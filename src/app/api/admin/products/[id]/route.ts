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

  // Quick status actions: archive / unarchive
  if (body && typeof body === "object" && "action" in body) {
    const action = (body as { action?: string }).action;
    if (action === "unarchive" || action === "archive") {
      const existing = await prisma.product.findUnique({
        where: { id },
        select: { id: true, title: true },
      });
      if (!existing) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      const nextActive = action === "unarchive";
      await prisma.$transaction([
        prisma.product.update({
          where: { id },
          data: {
            isActive: nextActive,
            ...(nextActive ? {} : { isFeatured: false }),
          },
        }),
        prisma.auditLog.create({
          data: {
            adminUserId: auth.session.sub,
            action: nextActive ? "PRODUCT_UNARCHIVE" : "PRODUCT_ARCHIVE",
            entityType: "Product",
            entityId: id,
            summary: `${nextActive ? "Unarchived" : "Archived"} product "${existing.title}"`,
          },
        }),
      ]);
      return NextResponse.json({ ok: true, isActive: nextActive });
    }
  }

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
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const permanent = new URL(request.url).searchParams.get("permanent") === "1";

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { select: { url: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (permanent) {
    const orderRefCount = await prisma.orderItem.count({ where: { productId: id } });
    if (orderRefCount > 0) {
      return NextResponse.json(
        {
          error:
            "This product is part of existing customer orders and cannot be permanently deleted. Archive it instead to hide it from the storefront.",
        },
        { status: 409 }
      );
    }

    // Collect any D1 UploadedImage IDs used exclusively by this product
    const mediaIds = existing.images
      .map((img) => img.url)
      .filter((url) => url.startsWith("/api/media/") && !url.startsWith("/api/media/products%2F"))
      .map((url) => url.replace("/api/media/", ""));

    await prisma.$transaction(async (tx) => {
      await tx.product.delete({ where: { id } });
      await tx.auditLog.create({
        data: {
          adminUserId: auth.session.sub,
          action: "PRODUCT_DELETE",
          entityType: "Product",
          entityId: id,
          summary: `Permanently deleted product "${existing.title}"`,
        },
      });
    });

    // Clean up orphaned D1 uploaded images
    for (const mediaId of mediaIds) {
      const stillUsed = await prisma.productImage.count({
        where: { url: `/api/media/${mediaId}` },
      });
      if (stillUsed === 0) {
        await prisma.uploadedImage.deleteMany({ where: { id: mediaId } }).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true, deleted: true });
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

  return NextResponse.json({ ok: true, archived: true });
}
