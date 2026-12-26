import React from "react";
import { prisma } from "@/lib/prisma";
import { AdminInventoryClient } from "@/components/admin-inventory-client";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const [variants, logs] = await Promise.all([
    prisma.productVariant.findMany({
      include: {
        product: {
          select: {
            title: true,
            lowStockThreshold: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: [{ stockQty: "asc" }, { sku: "asc" }],
    }),
    prisma.inventoryLog.findMany({
      include: {
        variant: {
          select: {
            label: true,
            product: { select: { title: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <AdminInventoryClient
      initialVariants={variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        stockQty: v.stockQty,
        productTitle: v.product.title,
        categoryName: v.product.category.name,
        lowStockThreshold: v.product.lowStockThreshold,
      }))}
      initialLogs={logs.map((l) => ({
        id: l.id,
        delta: l.delta,
        reason: l.reason,
        note: l.note,
        variantLabel: l.variant.label,
        productTitle: l.variant.product.title,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
