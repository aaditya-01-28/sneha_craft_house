import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validation";
import { calculateOrderTotals, getStoreSettings } from "@/lib/settings";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateOrderNumber } from "@/lib/utils";
import { codPaymentProvider, razorpayPaymentProvider } from "@/lib/payments";
import { getCustomerSession } from "@/lib/customer-auth";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`checkout:${ip}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your delivery details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const data = parsed.data;

    // Honeypot check
    if (data.website && data.website.length > 0) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    // Idempotency guard against double submits
    if (data.idempotencyKey) {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
        select: { orderNumber: true, totalPaise: true, paymentStatus: true, orderStatus: true },
      });
      if (existing) {
        return NextResponse.json({ order: existing, duplicate: true }, { status: 200 });
      }
    }

    const settings = await getStoreSettings();
    const customerSession = await getCustomerSession();

    if (data.paymentMethod === "RAZORPAY" && (!settings.razorpayEnabled || !razorpayPaymentProvider.isEnabled())) {
      return NextResponse.json(
        { error: "Online prepaid payment is coming soon. Please choose Cash on Delivery." },
        { status: 400 }
      );
    }

    if (data.paymentMethod === "COD" && !settings.codEnabled) {
      return NextResponse.json(
        { error: "Cash on Delivery is currently paused. Please contact our helpdesk." },
        { status: 400 }
      );
    }

    // Consolidate duplicate variantIds
    const qtyByVariant = new Map<string, number>();
    for (const item of data.items) {
      qtyByVariant.set(item.variantId, (qtyByVariant.get(item.variantId) ?? 0) + item.quantity);
    }
    const requestedVariantIds = Array.from(qtyByVariant.keys());

    const result = await prisma.$transaction(async (tx) => {
      const variants = await tx.productVariant.findMany({
        where: {
          id: { in: requestedVariantIds },
          isActive: true,
          product: { isActive: true },
        },
        include: {
          product: { select: { id: true, title: true } },
        },
      });

      if (variants.length !== requestedVariantIds.length) {
        throw new Error("UNAVAILABLE_ITEM");
      }

      let subtotalPaise = 0;
      const lineItems: Array<{
        productId: string;
        variantId: string;
        titleSnapshot: string;
        variantSnapshot: string;
        unitPricePaise: number;
        quantity: number;
        lineTotalPaise: number;
      }> = [];

      for (const variant of variants) {
        const qty = qtyByVariant.get(variant.id) ?? 0;
        if (qty <= 0) throw new Error("INVALID_QTY");

        // Atomic conditional decrement prevents race-condition overselling
        const updated = await tx.productVariant.updateMany({
          where: { id: variant.id, stockQty: { gte: qty } },
          data: { stockQty: { decrement: qty } },
        });
        if (updated.count === 0) {
          throw new Error(`OUT_OF_STOCK:${variant.product.title} (${variant.label})`);
        }

        const lineTotalPaise = variant.pricePaise * qty;
        subtotalPaise += lineTotalPaise;
        lineItems.push({
          productId: variant.product.id,
          variantId: variant.id,
          titleSnapshot: variant.product.title,
          variantSnapshot: variant.label,
          unitPricePaise: variant.pricePaise,
          quantity: qty,
          lineTotalPaise,
        });

        await tx.inventoryLog.create({
          data: {
            variantId: variant.id,
            delta: -qty,
            reason: "SALE",
            note: "Customer order checkout",
          },
        });
      }

      if (data.paymentMethod === "COD") {
        if (subtotalPaise < settings.codMinOrderPaise) {
          throw new Error("COD_MIN");
        }
        if (subtotalPaise > settings.codMaxOrderPaise) {
          throw new Error("COD_MAX");
        }
      }

      const totals = calculateOrderTotals(subtotalPaise, data.paymentMethod, settings);
      const orderNumber = generateOrderNumber();

      const paymentInit =
        data.paymentMethod === "RAZORPAY"
          ? await razorpayPaymentProvider.initiateOrder({
              orderNumber,
              amountPaise: totals.totalPaise,
              currency: "INR",
            })
          : await codPaymentProvider.initiateOrder({
              orderNumber,
              amountPaise: totals.totalPaise,
              currency: "INR",
            });

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: customerSession?.sub ?? null,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail,
          shippingAddress: data.shippingAddress,
          landmark: data.landmark,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          giftNote: data.giftNote,
          paymentMethod: paymentInit.provider,
          paymentStatus: paymentInit.paymentStatus,
          orderStatus: "NEW",
          subtotalPaise: totals.subtotalPaise,
          shippingPaise: totals.shippingPaise,
          codFeePaise: totals.codFeePaise,
          totalPaise: totals.totalPaise,
          idempotencyKey: data.idempotencyKey || null,
          items: {
            create: lineItems,
          },
        },
        select: {
          id: true,
          orderNumber: true,
          subtotalPaise: true,
          shippingPaise: true,
          codFeePaise: true,
          totalPaise: true,
          paymentMethod: true,
          paymentStatus: true,
          orderStatus: true,
          city: true,
          state: true,
          items: {
            select: {
              titleSnapshot: true,
              variantSnapshot: true,
              quantity: true,
              lineTotalPaise: true,
            },
          },
        },
      });

      if (customerSession) {
        await tx.cartItem.deleteMany({ where: { userId: customerSession.sub } });
      }

      return createdOrder;
    });

    const emailStatus = await sendOrderConfirmationEmail({
      toEmail: data.customerEmail,
      customerName: data.customerName,
      orderNumber: result.orderNumber,
      paymentMethod: result.paymentMethod,
      subtotalPaise: result.subtotalPaise,
      shippingPaise: result.shippingPaise,
      codFeePaise: result.codFeePaise,
      totalPaise: result.totalPaise,
      shippingAddress: data.shippingAddress,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      dispatchTimeline: settings.dispatchTimeline,
      deliveryTimeline: settings.deliveryTimeline,
      items: result.items,
    });

    await prisma.order.update({
      where: { id: result.id },
      data: {
        confirmationEmailStatus: emailStatus,
        confirmationEmailSentAt: emailStatus === "SENT" || emailStatus === "LOGGED_DEV" ? new Date() : null,
      },
    });

    return NextResponse.json(
      {
        order: {
          orderNumber: result.orderNumber,
          subtotalPaise: result.subtotalPaise,
          shippingPaise: result.shippingPaise,
          codFeePaise: result.codFeePaise,
          totalPaise: result.totalPaise,
          paymentMethod: result.paymentMethod,
          paymentStatus: result.paymentStatus,
          orderStatus: result.orderStatus,
          city: result.city,
          state: result.state,
          confirmationEmailStatus: emailStatus,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "UNAVAILABLE_ITEM") {
      return NextResponse.json(
        { error: "One or more items in your bag are no longer available." },
        { status: 409 }
      );
    }
    if (message.startsWith("OUT_OF_STOCK:")) {
      const label = message.replace("OUT_OF_STOCK:", "");
      return NextResponse.json(
        { error: `Insufficient stock for ${label}. Please reduce quantity.` },
        { status: 409 }
      );
    }
    if (message === "COD_MIN") {
      return NextResponse.json(
        { error: "Your order is below the minimum Cash on Delivery amount." },
        { status: 400 }
      );
    }
    if (message === "COD_MAX") {
      return NextResponse.json(
        { error: "Order exceeds the maximum Cash on Delivery limit. Please contact our helpdesk for bulk orders." },
        { status: 400 }
      );
    }
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Could not place your order right now. Please try again." },
      { status: 500 }
    );
  }
}
