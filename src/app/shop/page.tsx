import React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/store-shell";
import { ProductCard } from "@/components/product-card";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
    inStock?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const activeCategory = params.category || "";
  const query = (params.q || "").trim();
  const sort = params.sort || "newest";
  const inStockOnly = params.inStock === "1";

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const orderBy =
    sort === "price_asc"
      ? { basePricePaise: "asc" as const }
      : sort === "price_desc"
      ? { basePricePaise: "desc" as const }
      : { createdAt: "desc" as const };

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(activeCategory ? { category: { slug: activeCategory } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query } },
              { description: { contains: query } },
              { flowerType: { contains: query } },
            ],
          }
        : {}),
    },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, select: { stockQty: true } },
    },
    orderBy,
  });

  const filtered = inStockOnly
    ? products.filter((p) => p.variants.some((v) => v.stockQty > 0))
    : products;

  const currentCat = categories.find((c) => c.slug === activeCategory);

  return (
    <StoreShell>
      <section className="border-b border-linen bg-cream/50 py-10">
        <div className="container-page">
          <h1 className="text-3xl font-medium text-espresso sm:text-4xl">
            {currentCat ? currentCat.name : "All handcrafted creations"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-taupe sm:text-base">
            {currentCat?.description ||
              "Browse bouquets, flower pots, single stems, glowing flower lamps, home decor, and kitchen accents."}
          </p>

          <form method="GET" action="/shop" className="mt-6 flex flex-col gap-3 sm:flex-row">
            {activeCategory ? (
              <input type="hidden" name="category" value={activeCategory} />
            ) : null}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search tulips, sunflower, lamp, daisy..."
                className="input-field pl-10"
                aria-label="Search products"
              />
            </div>
            <select
              name="sort"
              defaultValue={sort}
              className="input-field sm:w-48"
              aria-label="Sort products"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <button type="submit" className="btn-primary shrink-0">
              Apply
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              href={query ? `/shop?q=${encodeURIComponent(query)}` : "/shop"}
              className={cn(
                "inline-flex min-h-[36px] items-center rounded-full border px-4 text-xs font-medium transition",
                !activeCategory
                  ? "border-espresso bg-espresso text-ivory"
                  : "border-linen bg-white text-espresso hover:border-espresso/40"
              )}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}${query ? `&q=${encodeURIComponent(query)}` : ""}${sort !== "newest" ? `&sort=${sort}` : ""}`}
                className={cn(
                  "inline-flex min-h-[36px] items-center rounded-full border px-4 text-xs font-medium transition",
                  activeCategory === cat.slug
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-linen bg-white text-espresso hover:border-espresso/40"
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-page">
          <div className="mb-6 flex items-center justify-between text-sm text-taupe">
            <span>
              Showing <strong className="text-espresso">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </span>
            {activeCategory || query ? (
              <Link href="/shop" className="text-terracotta hover:underline">
                Clear filters
              </Link>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="card-surface p-12 text-center">
              <p className="font-serif text-xl text-espresso">No matching creations found</p>
              <p className="mt-2 text-sm text-taupe">
                Try clearing your search or send us a custom bouquet request via the Helpdesk.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/shop" className="btn-secondary">
                  View All Products
                </Link>
                <Link href="/support?topic=CUSTOM_BOUQUET" className="btn-primary">
                  Request Custom Piece
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    basePricePaise: product.basePricePaise,
                    compareAtPricePaise: product.compareAtPricePaise,
                    categoryName: product.category.name,
                    imageUrl: product.images[0]?.url ?? null,
                    totalStock: product.variants.reduce((sum, v) => sum + v.stockQty, 0),
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </StoreShell>
  );
}
