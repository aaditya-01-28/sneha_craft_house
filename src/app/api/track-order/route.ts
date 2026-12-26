import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackOrderSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`track:${ip}`, 20, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many lookup attempts. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = trackOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please enter a valid order number and 10-digit mobile number.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: parsed.data.orderNumber.toUpperCase(),
        customerPhone: parsed.data.customerPhone,
      },
      select: {
        orderNumber: true,
        orderStatus: true,
        paymentMethod: true,
        paymentStatus: true,
        city: true,
        state: true,
        pincode: true,
        subtotalPaise: true,
        shippingPaise: true,
        codFeePaise: true,
        totalPaise: true,
        courierName: true,
        trackingNumber: true,
        trackingUrl: true,
        createdAt: true,
        updatedAt: true,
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

    if (!order) {
      return NextResponse.json(
        { error: "No order matched that order number and mobile number." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("Track order error:", err);
    return NextResponse.json({ error: "Unable to check order status right now." }, { status: 500 });
  }
}
