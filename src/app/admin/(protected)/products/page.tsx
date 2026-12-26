import React from "react";
import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/utils";
import { AdminProductsClient } from "@/components/admin-products-client";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <AdminProductsClient
      initialProducts={products.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        description: p.description,
        flowerType: p.flowerType,
        occasionTags: parseTags(p.occasionTags),
        dispatchDays: p.dispatchDays,
        basePricePaise: p.basePricePaise,
        compareAtPricePaise: p.compareAtPricePaise,
        categoryId: p.categoryId,
        categoryName: p.category.name,
        lowStockThreshold: p.lowStockThreshold,
        isFeatured: p.isFeatured,
        isActive: p.isActive,
        images: p.images.map((i) => ({ url: i.url, altText: i.altText })),
        variants: p.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          label: v.label,
          colorName: v.colorName,
          colorHex: v.colorHex,
          wrapStyle: v.wrapStyle,
          pricePaise: v.pricePaise,
          stockQty: v.stockQty,
          isActive: v.isActive,
        })),
      }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
    />
  );
}
