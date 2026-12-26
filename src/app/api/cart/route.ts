import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireCustomerApi } from "@/lib/customer-auth";

const cartSyncSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .max(30),
});

async function loadFormattedCart(userId: string) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      variant: {
        include: {
          product: {
            include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return rows
    .filter((r) => r.variant.isActive && r.variant.product.isActive)
    .map((r) => ({
      productId: r.variant.product.id,
      variantId: r.variant.id,
      slug: r.variant.product.slug,
      title: r.variant.product.title,
      variantLabel: r.variant.label,
      unitPricePaise: r.variant.pricePaise,
      imageUrl: r.variant.product.images[0]?.url ?? "placeholder:bouquet",
      stockQty: r.variant.stockQty,
      quantity: Math.min(Math.max(1, r.quantity), Math.max(1, r.variant.stockQty)),
    }));
}

export async function GET() {
  const auth = await requireCustomerApi();
  if (auth.error) return auth.error;
  const items = await loadFormattedCart(auth.session.sub);
  return NextResponse.json({ items });
}

export async function PUT(request: Request) {
  const auth = await requireCustomerApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = cartSyncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart items." }, { status: 422 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.cartItem.deleteMany({ where: { userId: auth.session.sub } });
    for (const item of parsed.data.items) {
      const exists = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { id: true, stockQty: true },
      });
      if (!exists || exists.stockQty <= 0) continue;
      await tx.cartItem.create({
        data: {
          userId: auth.session.sub,
          variantId: exists.id,
          quantity: Math.min(item.quantity, exists.stockQty),
        },
      });
    }
  });

  const items = await loadFormattedCart(auth.session.sub);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  // Merges guest localStorage items into the signed-in user's saved DB bag
  const auth = await requireCustomerApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = cartSyncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart items." }, { status: 422 });
  }

  await prisma.$transaction(async (tx) => {
    for (const item of parsed.data.items) {
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { id: true, stockQty: true, isActive: true },
      });
      if (!variant || !variant.isActive || variant.stockQty <= 0) continue;

      const existing = await tx.cartItem.findUnique({
        where: {
          userId_variantId: {
            userId: auth.session.sub,
            variantId: variant.id,
          },
        },
      });

      const nextQty = Math.min(
        variant.stockQty,
        existing ? Math.max(existing.quantity, item.quantity) : item.quantity
      );

      await tx.cartItem.upsert({
        where: {
          userId_variantId: {
            userId: auth.session.sub,
            variantId: variant.id,
          },
        },
        update: { quantity: nextQty },
        create: {
          userId: auth.session.sub,
          variantId: variant.id,
          quantity: nextQty,
        },
      });
    }
  });

  const items = await loadFormattedCart(auth.session.sub);
  return NextResponse.json({ items });
}
