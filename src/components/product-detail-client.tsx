"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingBag, Truck, ShieldCheck, MessageCircle } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { ProductVisual } from "@/components/product-art";
import { buildWhatsAppUrl, cn, formatINR } from "@/lib/utils";

interface VariantOption {
  id: string;
  sku: string;
  label: string;
  colorName: string;
  colorHex: string;
  wrapStyle: string;
  pricePaise: number;
  stockQty: number;
}

interface ProductDetailClientProps {
  product: {
    id: string;
    slug: string;
    title: string;
    description: string;
    flowerType: string;
    careInstructions: string;
    dispatchDays: string;
    compareAtPricePaise: number | null;
    categoryName: string;
    categorySlug: string;
    images: Array<{ id: string; url: string; altText: string }>;
    variants: VariantOption[];
    occasionTags: string[];
  };
  deliveryTimeline: string;
  codFeePaise: number;
  freeShippingThresholdPaise: number;
  whatsappNumber?: string;
}

export function ProductDetailClient({
  product,
  deliveryTimeline,
  codFeePaise,
  freeShippingThresholdPaise,
  whatsappNumber = "",
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const currentImage = product.images[selectedImageIdx] ?? product.images[0];
  const outOfStock = !selectedVariant || selectedVariant.stockQty <= 0;

  function handleAddToCart(buyNow = false) {
    if (!selectedVariant || outOfStock) return;
    addItem(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        title: product.title,
        variantLabel: selectedVariant.label,
        unitPricePaise: selectedVariant.pricePaise,
        imageUrl: currentImage?.url ?? "placeholder:bouquet",
        stockQty: selectedVariant.stockQty,
      },
      qty
    );
    if (buyNow) {
      router.push("/checkout");
    }
  }

  function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9]\d{5}$/.test(cleaned)) {
      setPincodeResult("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setPincodeResult(
      `Deliverable to ${cleaned} • Estimated ${deliveryTimeline} • Cash on Delivery available.`
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div className="aspect-[4/5] w-full overflow-hidden rounded-card border border-linen bg-cream">
          <ProductVisual
            url={currentImage?.url ?? "placeholder:bouquet"}
            alt={currentImage?.altText || product.title}
          />
        </div>
        {product.images.length > 1 ? (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={cn(
                  "h-20 w-20 shrink-0 overflow-hidden rounded-btn border-2 transition",
                  idx === selectedImageIdx ? "border-terracotta" : "border-linen"
                )}
              >
                <ProductVisual url={img.url} alt={img.altText || product.title} />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Info & Buy Box */}
      <div className="space-y-6 lg:col-span-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-terracotta">
            {product.categoryName}
          </p>
          <h1 className="mt-2 text-3xl font-medium text-espresso sm:text-4xl">
            {product.title}
          </h1>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-espresso">
              {formatINR(selectedVariant?.pricePaise ?? 0)}
            </span>
            {product.compareAtPricePaise &&
            selectedVariant &&
            product.compareAtPricePaise > selectedVariant.pricePaise ? (
              <span className="text-base text-taupe line-through">
                {formatINR(product.compareAtPricePaise)}
              </span>
            ) : null}
            <span className="text-xs text-taupe">Inclusive of all taxes</span>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-taupe sm:text-base">
          {product.description}
        </p>

        {/* Variants */}
        {product.variants.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-espresso">
                Option: <span className="text-taupe">{selectedVariant?.label}</span>
              </span>
              {selectedVariant ? (
                <span
                  className={cn(
                    "text-xs font-medium",
                    selectedVariant.stockQty <= 0
                      ? "text-danger"
                      : selectedVariant.stockQty <= 3
                      ? "text-warning"
                      : "text-sage-dark"
                  )}
                >
                  {selectedVariant.stockQty <= 0
                    ? "Out of stock"
                    : selectedVariant.stockQty <= 3
                    ? `Only ${selectedVariant.stockQty} left`
                    : `${selectedVariant.stockQty} in stock`}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQty(1);
                    }}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-2 rounded-btn border px-3.5 py-2 text-xs font-medium transition",
                      active
                        ? "border-espresso bg-espresso text-ivory"
                        : "border-linen bg-white text-espresso hover:border-espresso/40",
                      variant.stockQty <= 0 && "opacity-60"
                    )}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.colorHex }}
                      aria-hidden="true"
                    />
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Quantity + Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="inline-flex h-[48px] items-center justify-between rounded-btn border border-linen bg-white sm:w-32">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="inline-flex h-full w-10 items-center justify-center text-espresso hover:bg-cream"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium">{qty}</span>
            <button
              type="button"
              onClick={() =>
                setQty((q) => Math.min(selectedVariant?.stockQty ?? 1, q + 1))
              }
              disabled={outOfStock || qty >= (selectedVariant?.stockQty ?? 1)}
              className="inline-flex h-full w-10 items-center justify-center text-espresso hover:bg-cream disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(false)}
            className="btn-secondary flex-1"
          >
            <ShoppingBag className="h-4 w-4" />
            {outOfStock ? "Out of Stock" : "Add to Bag"}
          </button>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(true)}
            className="btn-primary flex-1"
          >
            Order with COD
          </button>
        </div>

        {whatsappNumber ? (
          <a
            href={buildWhatsAppUrl(
              whatsappNumber,
              `Hi Sneha's Craft House! I'd like to order / ask about:\n• ${product.title}${selectedVariant ? ` (${selectedVariant.label})` : ""}\n• Qty: ${qty}\n• Price: ${formatINR((selectedVariant?.pricePaise ?? 0) * qty)}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-btn border border-[#1F6E43]/30 bg-[#EBF5EF] px-5 py-2.5 text-sm font-medium text-[#175533] transition hover:border-[#1F6E43] hover:bg-[#DDEFE4]"
          >
            <MessageCircle className="h-4 w-4" />
            Order or Ask on WhatsApp
          </a>
        ) : null}

        {/* Pincode Delivery Checker */}
        <div className="card-surface p-4">
          <form onSubmit={handleCheckPincode} className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit pincode"
              className="input-field bg-white"
              aria-label="Check delivery pincode"
            />
            <button type="submit" className="btn-secondary shrink-0 px-4">
              Check
            </button>
          </form>
          {pincodeResult ? (
            <p className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-sage-dark">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {pincodeResult}
            </p>
          ) : (
            <p className="mt-2.5 flex items-center gap-4 text-xs text-taupe">
              <span className="inline-flex items-center gap-1">
                <Truck className="h-3.5 w-3.5" />
                Dispatches in {product.dispatchDays}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                COD fee {formatINR(codFeePaise)} • Free ship ≥{" "}
                {formatINR(freeShippingThresholdPaise)}
              </span>
            </p>
          )}
        </div>

        {/* Care & Details */}
        <div className="space-y-3 border-t border-linen pt-5 text-sm">
          <div>
            <h2 className="font-sans text-sm font-semibold text-espresso">
              Care instructions
            </h2>
            <p className="mt-1 leading-relaxed text-taupe">
              {product.careInstructions}
            </p>
          </div>
          {product.occasionTags.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {product.occasionTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-linen bg-cream px-3 py-1 text-xs text-taupe"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
