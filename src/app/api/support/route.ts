import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supportTicketSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateTicketNumber } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`support:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many queries submitted. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = supportTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber: generateTicketNumber(),
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        topic: parsed.data.topic,
        orderNumber: parsed.data.orderNumber.toUpperCase(),
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "OPEN",
        priority: parsed.data.topic === "DAMAGED_ITEM" ? "HIGH" : "NORMAL",
      },
      select: { ticketNumber: true, status: true },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    console.error("Support ticket error:", err);
    return NextResponse.json(
      { error: "Unable to submit your query right now. Please try again." },
      { status: 500 }
    );
  }
}
