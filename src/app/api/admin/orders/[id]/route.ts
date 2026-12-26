import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { orderStatusUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order update.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!order) throw new Error("NOT_FOUND");

      const shouldRestoreStock =
        (parsed.data.orderStatus === "CANCELLED" || parsed.data.orderStatus === "RTO") &&
        !order.stockRestored;

      if (shouldRestoreStock) {
        const reason =
          parsed.data.orderStatus === "RTO" ? "RTO_RESTORE" : "CANCEL_RESTORE";
        for (const item of order.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQty: { increment: item.quantity } },
          });
          await tx.inventoryLog.create({
            data: {
              variantId: item.variantId,
              delta: item.quantity,
              reason,
              note: `Auto-restored from ${order.orderNumber}`,
              adminUserId: auth.session.sub,
            },
          });
        }
      }

      const nextPaymentStatus =
        parsed.data.paymentStatus ??
        (parsed.data.orderStatus === "DELIVERED" && order.paymentMethod === "COD"
          ? "PAID"
          : order.paymentStatus);

      const saved = await tx.order.update({
        where: { id },
        data: {
          orderStatus: parsed.data.orderStatus,
          paymentStatus: nextPaymentStatus,
          courierName: parsed.data.courierName,
          trackingNumber: parsed.data.trackingNumber,
          trackingUrl: parsed.data.trackingUrl,
          adminNotes: parsed.data.adminNotes,
          stockRestored: order.stockRestored || shouldRestoreStock,
        },
        include: { items: true },
      });

      await tx.auditLog.create({
        data: {
          adminUserId: auth.session.sub,
          action: "ORDER_UPDATE",
          entityType: "Order",
          entityId: id,
          summary: `${order.orderNumber} → ${parsed.data.orderStatus}${shouldRestoreStock ? " (stock restored)" : ""}`,
        },
      });

      return saved;
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    console.error("Order update error:", err);
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}
