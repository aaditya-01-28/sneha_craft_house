import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPayload, verifyRazorpayWebhookSignature } from "@/lib/payments";

/**
 * Future Razorpay webhook receiver.
 * Verifies HMAC-SHA256 signature on the raw request body and records PaymentEvent
 * with a unique payloadHash for idempotency before updating any order.
 */
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  if (!secret || process.env.RAZORPAY_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Razorpay webhooks are not enabled yet." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const payloadHash = hashPayload(rawBody);
  const existing = await prisma.paymentEvent.findUnique({ where: { payloadHash } });
  if (existing) {
    return NextResponse.json({ status: "duplicate_ignored" }, { status: 200 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string; notes?: { orderNumber?: string } } } };
    };
    const paymentEntity = event.payload?.payment?.entity;
    const orderNumber = paymentEntity?.notes?.orderNumber;

    if (event.event === "payment.captured" && orderNumber) {
      await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({ where: { orderNumber } });
        if (!order) return;

        await tx.paymentEvent.create({
          data: {
            orderId: order.id,
            provider: "RAZORPAY",
            externalOrderId: paymentEntity?.order_id || "",
            externalPaymentId: paymentEntity?.id || "",
            eventType: event.event || "payment.captured",
            signatureVerified: true,
            payloadHash,
          },
        });

        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            orderStatus: order.orderStatus === "NEW" ? "COD_CONFIRMED" : order.orderStatus,
          },
        });
      });
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook processing error." }, { status: 500 });
  }
}
