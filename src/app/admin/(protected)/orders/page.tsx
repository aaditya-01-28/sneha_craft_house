import React from "react";
import { prisma } from "@/lib/prisma";
import { AdminOrdersClient } from "@/components/admin-orders-client";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      items: {
        select: {
          titleSnapshot: true,
          variantSnapshot: true,
          quantity: true,
          lineTotalPaise: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminOrdersClient
      initialOrders={orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
