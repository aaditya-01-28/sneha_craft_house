import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { stockAdjustSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = stockAdjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid stock adjustment.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({
        where: { id: parsed.data.variantId },
        include: { product: { select: { title: true } } },
      });
      if (!variant) throw new Error("NOT_FOUND");

      const nextQty = variant.stockQty + parsed.data.delta;
      if (nextQty < 0) throw new Error("NEGATIVE_STOCK");

      const updated = await tx.productVariant.update({
        where: { id: variant.id },
        data: { stockQty: nextQty },
      });

      const log = await tx.inventoryLog.create({
        data: {
          variantId: variant.id,
          delta: parsed.data.delta,
          reason: parsed.data.reason,
          note: parsed.data.note,
          adminUserId: auth.session.sub,
        },
      });

      await tx.auditLog.create({
        data: {
          adminUserId: auth.session.sub,
          action: "STOCK_ADJUST",
          entityType: "ProductVariant",
          entityId: variant.id,
          summary: `${variant.product.title} (${variant.label}): ${parsed.data.delta > 0 ? "+" : ""}${parsed.data.delta} → ${nextQty}`,
        },
      });

      return { variant: updated, log };
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Variant not found." }, { status: 404 });
    }
    if (err instanceof Error && err.message === "NEGATIVE_STOCK") {
      return NextResponse.json({ error: "Stock quantity cannot go below zero." }, { status: 400 });
    }
    console.error("Stock adjust error:", err);
    return NextResponse.json({ error: "Could not adjust stock." }, { status: 500 });
  }
}
