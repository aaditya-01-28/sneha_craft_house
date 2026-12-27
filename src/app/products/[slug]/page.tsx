import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { parseTags } from "@/lib/utils";
import { StoreShell } from "@/components/store-shell";
import { ProductDetailClient } from "@/components/product-detail-client";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, product] = await Promise.all([
    getStoreSettings(),
    prisma.product.findFirst({
      where: { slug, isActive: true },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { pricePaise: "asc" } },
      },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      categoryId: product.categoryId,
    },
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, select: { stockQty: true } },
    },
    take: 4,
  });

  return (
    <StoreShell>
      <div className="container-page py-8 sm:py-12">
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-taupe hover:text-espresso"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {product.category.name}
        </Link>

        <ProductDetailClient
          product={{
            id: product.id,
            slug: product.slug,
            title: product.title,
            description: product.description,
            flowerType: product.flowerType,
            careInstructions: product.careInstructions,
            dispatchDays: product.dispatchDays,
            compareAtPricePaise: product.compareAtPricePaise,
            categoryName: product.category.name,
            categorySlug: product.category.slug,
            images: product.images.map((i) => ({
              id: i.id,
              url: i.url,
              altText: i.altText,
            })),
            variants: product.variants.map((v) => ({
              id: v.id,
              sku: v.sku,
              label: v.label,
              colorName: v.colorName,
              colorHex: v.colorHex,
              wrapStyle: v.wrapStyle,
              pricePaise: v.pricePaise,
              stockQty: v.stockQty,
            })),
            occasionTags: parseTags(product.occasionTags),
          }}
          deliveryTimeline={settings.deliveryTimeline}
          codFeePaise={settings.codFeePaise}
          freeShippingThresholdPaise={settings.freeShippingThresholdPaise}
          whatsappNumber={settings.whatsappNumber}
        />

        {related.length > 0 ? (
          <section className="mt-16 border-t border-linen pt-12">
            <h2 className="text-2xl font-medium text-espresso sm:text-3xl">
              You may also like
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    id: p.id,
                    slug: p.slug,
                    title: p.title,
                    basePricePaise: p.basePricePaise,
                    compareAtPricePaise: p.compareAtPricePaise,
                    categoryName: p.category.name,
                    imageUrl: p.images[0]?.url ?? null,
                    totalStock: p.variants.reduce((sum, v) => sum + v.stockQty, 0),
                  }}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </StoreShell>
  );
}
