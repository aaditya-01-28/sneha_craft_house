import React from "react";
import Link from "next/link";
import { ArrowRight, Truck, ShieldCheck, Sparkles, Gift, ChevronDown } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatINR } from "@/lib/utils";
import { StoreShell } from "@/components/store-shell";
import { ProductCard } from "@/components/product-card";
import { ProductVisual } from "@/components/product-art";

export const dynamic = "force-dynamic";

const CATEGORY_ART: Record<string, string> = {
  bouquets: "/products/trio-pastel-bouquets.jpg",
  "flower-pots": "placeholder:pot",
  "flower-stems": "/products/crimson-red-lily-bouquet.jpg",
  "flower-lamps": "/products/glowing-led-bouquet-night.jpg",
  "home-decor": "/products/rainbow-mixed-bouquet.jpg",
  kitchen: "placeholder:kitchen",
};

const FAQS = [
  {
    q: "Do pipe cleaner flowers really last forever?",
    a: "Yes. Every petal and leaf is twisted from soft velvet chenille stems over a bendable wire core. They never wilt, shed, or need water — just dust gently with a soft dry brush.",
  },
  {
    q: "How do Cash on Delivery (COD) and PAN India shipping work?",
    a: "We craft your order within 2–4 business days and dispatch PAN India (delivery usually takes 5–8 business days). Simply select Cash on Delivery at checkout and pay when your parcel arrives.",
  },
  {
    q: "Can I customize colors, stem count, or add a gift note?",
    a: "Absolutely. You can add a personal gift note at checkout, or send us a custom bouquet request through our Helpdesk with your preferred colors and occasion.",
  },
  {
    q: "When will online UPI / card payments be available?",
    a: "We are integrating a secure prepaid payment gateway (UPI, cards, and netbanking) soon. Until then, all orders are smoothly accepted via Cash on Delivery.",
  },
];

export default async function HomePage() {
  const [settings, categories, featuredProducts] = await Promise.all([
    getStoreSettings(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        variants: { where: { isActive: true }, select: { stockQty: true } },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <StoreShell>
      {/* Hero */}
      <section className="border-b border-linen bg-ivory">
        <div className="container-page grid items-center gap-8 py-8 lg:grid-cols-12 lg:py-12">
          <div className="animate-hero-enter space-y-6 lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-linen bg-cream px-3.5 py-1.5 text-xs font-medium text-espresso">
              <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              Handcrafted in India • Cash on Delivery Available
            </p>
            <h1 className="text-4xl font-medium leading-[1.12] text-espresso sm:text-5xl lg:text-[3.4rem]">
              Everlasting pipe cleaner flowers, twisted by hand.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-taupe sm:text-lg">
              Bouquets, flower pots, single stems, glowing flower lamps, home
              decor, and kitchen accents that never wilt. Dispatched in{" "}
              {settings.dispatchTimeline} across India.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link href="/shop" className="btn-primary">
                Shop the Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/support?topic=CUSTOM_BOUQUET" className="btn-secondary">
                Request Custom Bouquet
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-xs font-medium text-taupe">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-sage-dark" />
                Free shipping above {formatINR(settings.freeShippingThresholdPaise)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sage-dark" />
                Sturdy gift-safe packaging
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-[4/5] overflow-hidden rounded-card border border-linen bg-cream shadow-soft">
                <ProductVisual
                  url="/products/trio-pastel-bouquets.jpg"
                  alt="Handcrafted pastel pipe cleaner flower bouquets in sky blue, blush pink, and lavender"
                />
              </div>
              <div className="mt-6 aspect-[4/5] overflow-hidden rounded-card border border-linen bg-cream shadow-soft">
                <ProductVisual
                  url="/products/royal-crimson-gold-bouquet.jpg"
                  alt="Royal crimson and gold handcrafted tulip and lily bouquet in dark wrap"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-medium text-espresso sm:text-4xl">
                Shop by category
              </h2>
              <p className="mt-2 text-sm text-taupe sm:text-base">
                Six handcrafted collections designed for gifting and warm spaces.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-dark"
            >
              View all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-card border border-linen bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hover"
              >
                <div className="aspect-square w-full overflow-hidden border-b border-linen">
                  <ProductVisual
                    url={cat.imageUrl || CATEGORY_ART[cat.slug] || "placeholder:bouquet"}
                    alt={cat.name}
                    className="transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3 text-center">
                  <p className="font-serif text-sm font-medium text-espresso group-hover:text-terracotta">
                    {cat.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-taupe">
                    {cat._count.products} {cat._count.products === 1 ? "item" : "items"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Creations */}
      <section className="border-y border-linen bg-cream/60 py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-medium text-espresso sm:text-4xl">
                Featured keepsakes
              </h2>
              <p className="mt-2 text-sm text-taupe sm:text-base">
                Ready-to-gift favorites crafted with velvet chenille stems.
              </p>
            </div>
            <Link href="/shop" className="btn-secondary">
              Explore Catalog
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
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
        </div>
      </section>

      {/* Craft Story / Why Everlasting */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-medium text-espresso sm:text-4xl">
              Made slowly, kept for years
            </h2>
            <p className="mt-3 text-base leading-relaxed text-taupe">
              Every piece at {settings.businessName} is shaped, bent, and assembled
              by hand — turning soft fuzzy stems into lasting gifts that stay bright
              long after fresh flowers fade.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="card-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-btn bg-terracotta-soft text-terracotta-dark">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-medium text-espresso">
                Soft velvet texture
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                Built with dense chenille stems around sturdy wire cores so petals hold
                their shape and feel wonderfully tactile.
              </p>
            </div>

            <div className="card-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-btn bg-sage-soft text-sage-dark">
                <Gift className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-medium text-espresso">
                Gift-ready packaging
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                Bouquets arrive wrapped with ribbons and sturdy protective boxing,
                plus an optional personal note at no extra cost.
              </p>
            </div>

            <div className="card-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-btn bg-terracotta-soft text-terracotta-dark">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-medium text-espresso">
                Simple PAN India COD
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                Flat {formatINR(settings.flatShippingPaise)} shipping (free above{" "}
                {formatINR(settings.freeShippingThresholdPaise)}) and Cash on Delivery
                available across serviceable Indian pincodes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real Craft Gallery Strip */}
      <section className="border-t border-linen bg-cream/50 py-14 lg:py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-medium text-espresso sm:text-4xl">
                Fresh from our studio
              </h2>
              <p className="mt-1.5 text-sm text-taupe sm:text-base">
                Real daylight shots and warm LED night glow from recent handmade orders.
              </p>
            </div>
            <Link href="/shop?category=bouquets" className="btn-secondary">
              Shop Bouquets
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Link
              href="/products/pastel-lily-daisy-bouquet"
              className="group aspect-[4/5] overflow-hidden rounded-card border border-linen bg-white"
            >
              <ProductVisual
                url="/products/blush-pink-lily-bouquet.jpg"
                alt="Blush pink lily and gerbera pipe cleaner bouquet"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <Link
              href="/products/pastel-lily-daisy-bouquet"
              className="group aspect-[4/5] overflow-hidden rounded-card border border-linen bg-white"
            >
              <ProductVisual
                url="/products/lavender-lily-daisy-bouquet.jpg"
                alt="Lavender lily and daisy pipe cleaner bouquet"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <Link
              href="/products/pastel-lily-daisy-bouquet"
              className="group aspect-[4/5] overflow-hidden rounded-card border border-linen bg-white"
            >
              <ProductVisual
                url="/products/sky-blue-lily-bouquet.jpg"
                alt="Sky blue lily and daisy pipe cleaner bouquet"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <Link
              href="/products/glowing-led-bouquet-lamp"
              className="group aspect-[4/5] overflow-hidden rounded-card border border-linen bg-espresso"
            >
              <ProductVisual
                url="/products/glowing-led-bouquet-night.jpg"
                alt="Glowing LED fairy light pipe cleaner tulip and lily bouquet at night"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Custom Order CTA Band */}
      <section className="bg-espresso py-14 text-ivory lg:py-16">
        <div className="container-page flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-medium text-ivory sm:text-4xl">
              Planning a custom bouquet or return gifts?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80 sm:text-base">
              Pick your favorite colors, flower mix, or bulk event quantities. Share
              your idea through our Helpdesk and we will get back to you with timing
              and pricing.
            </p>
          </div>
          <Link
            href="/support?topic=CUSTOM_BOUQUET"
            className="btn-terracotta shrink-0"
          >
            Send a Custom Request
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-20">
        <div className="container-page max-w-3xl">
          <h2 className="text-center text-3xl font-medium text-espresso sm:text-4xl">
            Common questions
          </h2>
          <div className="mt-8 divide-y divide-linen rounded-card border border-linen bg-white">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-espresso">
                  <span>{faq.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-taupe transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-taupe">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
