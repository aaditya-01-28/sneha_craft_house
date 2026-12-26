import React from "react";
import { prisma } from "@/lib/prisma";
import { AdminQueriesClient } from "@/components/admin-queries-client";

export const dynamic = "force-dynamic";

export default async function AdminQueriesPage() {
  const tickets = await prisma.supportTicket.findMany({
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminQueriesClient
      initialTickets={tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        messages: t.messages.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        })),
      }))}
    />
  );
}
