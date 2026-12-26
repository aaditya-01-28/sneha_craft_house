import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { productInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const products = await prisma.product.findMany({
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check product fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.title);
  if (!slug) {
    return NextResponse.json({ error: "Could not generate a valid slug." }, { status: 422 });
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          title: data.title,
          slug,
          description: data.description,
          flowerType: data.flowerType,
          occasionTags: JSON.stringify(data.occasionTags),
          careInstructions:
            data.careInstructions ||
            "Handcrafted from velvet chenille stems. Dust gently with a soft dry brush and keep away from water or direct harsh flames.",
          dispatchDays: data.dispatchDays,
          basePricePaise: Math.round(data.basePriceRupees * 100),
          compareAtPricePaise:
            data.compareAtPriceRupees && data.compareAtPriceRupees > 0
              ? Math.round(data.compareAtPriceRupees * 100)
              : null,
          categoryId: data.categoryId,
          lowStockThreshold: data.lowStockThreshold,
          isFeatured: data.isFeatured,
          isActive: data.isActive,
          images: {
            create: data.imageUrls.map((img, i) => ({
              url: img.url,
              altText: img.altText || data.title,
              sortOrder: i,
              isPrimary: i === 0,
            })),
          },
          variants: {
            create: data.variants.map((v) => ({
              sku: v.sku.toUpperCase(),
              label: v.label,
              colorName: v.colorName,
              colorHex: v.colorHex,
              wrapStyle: v.wrapStyle,
              pricePaise: Math.round(v.priceRupees * 100),
              stockQty: v.stockQty,
              isActive: v.isActive,
            })),
          },
        },
        include: { variants: true, images: true, category: true },
      });

      await tx.auditLog.create({
        data: {
          adminUserId: auth.session.sub,
          action: "PRODUCT_CREATE",
          entityType: "Product",
          entityId: product.id,
          summary: `Created product "${product.title}" (${product.variants.length} variants)`,
        },
      });

      return product;
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "A product slug or variant SKU already exists. Please use a unique value." },
        { status: 409 }
      );
    }
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
