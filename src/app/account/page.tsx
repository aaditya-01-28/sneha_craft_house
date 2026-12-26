import React from "react";
import { prisma } from "@/lib/prisma";
import { requireCustomerPage } from "@/lib/customer-auth";
import { StoreShell } from "@/components/store-shell";
import { AccountClient } from "@/components/account-client";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireCustomerPage();
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, phone: true },
  });

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { userId: session.sub },
        ...(user?.email ? [{ customerEmail: user.email }] : []),
      ],
    },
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
    <StoreShell>
      <div className="container-page py-8 sm:py-12">
        <AccountClient
          userName={user?.name ?? session.name}
          userEmail={user?.email ?? session.email}
          userPhone={user?.phone ?? null}
          orders={orders.map((o) => ({
            ...o,
            createdAt: o.createdAt.toISOString(),
          }))}
        />
      </div>
    </StoreShell>
  );
}
