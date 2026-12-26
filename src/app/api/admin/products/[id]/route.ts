import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { productInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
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

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id },
        include: { variants: true },
      });
      if (!existing) throw new Error("NOT_FOUND");

      await tx.product.update({
        where: { id },
        data: {
          title: data.title,
          slug,
          description: data.description,
          flowerType: data.flowerType,
          occasionTags: JSON.stringify(data.occasionTags),
          careInstructions: data.careInstructions || existing.careInstructions,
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
        },
      });

      // Replace images cleanly
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (data.imageUrls.length > 0) {
        await tx.productImage.createMany({
          data: data.imageUrls.map((img, i) => ({
            productId: id,
            url: img.url,
            altText: img.altText || data.title,
            sortOrder: i,
            isPrimary: i === 0,
          })),
        });
      }

      // Upsert variants without deleting ones referenced by historical orders
      for (const v of data.variants) {
        if (v.id && existing.variants.some((ev) => ev.id === v.id)) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: {
              sku: v.sku.toUpperCase(),
              label: v.label,
              colorName: v.colorName,
              colorHex: v.colorHex,
              wrapStyle: v.wrapStyle,
              pricePaise: Math.round(v.priceRupees * 100),
              stockQty: v.stockQty,
              isActive: v.isActive,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              sku: v.sku.toUpperCase(),
              label: v.label,
              colorName: v.colorName,
              colorHex: v.colorHex,
              wrapStyle: v.wrapStyle,
              pricePaise: Math.round(v.priceRupees * 100),
              stockQty: v.stockQty,
              isActive: v.isActive,
            },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          adminUserId: auth.session.sub,
          action: "PRODUCT_UPDATE",
          entityType: "Product",
          entityId: id,
          summary: `Updated product "${data.title}"`,
        },
      });

      return tx.product.findUnique({
        where: { id },
        include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Duplicate slug or SKU detected. Use a unique value." },
        { status: 409 }
      );
    }
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true, title: true } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  // Soft-archive so historical order snapshots stay intact
  await prisma.$transaction([
    prisma.product.update({ where: { id }, data: { isActive: false, isFeatured: false } }),
    prisma.auditLog.create({
      data: {
        adminUserId: auth.session.sub,
        action: "PRODUCT_ARCHIVE",
        entityType: "Product",
        entityId: id,
        summary: `Archived product "${existing.title}"`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
