import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { ticketUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = ticketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ticket update." }, { status: 422 });
  }

  const existing = await prisma.supportTicket.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.replyBody && parsed.data.replyBody.trim().length > 0) {
      await tx.ticketMessage.create({
        data: {
          ticketId: id,
          senderType: "ADMIN",
          body: parsed.data.replyBody.trim(),
          isInternalNote: Boolean(parsed.data.isInternalNote),
        },
      });
    }

    return tx.supportTicket.update({
      where: { id },
      data: {
        status: parsed.data.status ?? existing.status,
        priority: parsed.data.priority ?? existing.priority,
      },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  });

  return NextResponse.json({ ticket: updated });
}
