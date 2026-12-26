"use client";

import React from "react";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatINR } from "@/lib/utils";
import { ProductVisual } from "@/components/product-art";

interface CartDrawerProps {
  freeShippingThresholdPaise: number;
}

export function CartDrawer({ freeShippingThresholdPaise }: CartDrawerProps) {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotalPaise } = useCart();

  if (!isOpen) return null;

  const remainingForFree = Math.max(0, freeShippingThresholdPaise - subtotalPaise);
  const progressPct = Math.min(
    100,
    Math.round((subtotalPaise / Math.max(1, freeShippingThresholdPaise)) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        onClick={closeCart}
        className="fixed inset-0 bg-espresso/40 backdrop-blur-[1px]"
        aria-label="Close shopping bag overlay"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-linen px-5 py-4">
          <h2 className="font-serif text-xl font-medium text-espresso">Your Bag</h2>
          <button
            type="button"
            onClick={closeCart}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-btn text-espresso hover:bg-cream"
            aria-label="Close shopping bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 ? (
          <div className="border-b border-linen bg-cream/70 px-5 py-3">
            <p className="text-xs font-medium text-espresso">
              {remainingForFree === 0
                ? "Free shipping unlocked for your order!"
                : `Add ${formatINR(remainingForFree)} more to unlock free PAN India shipping.`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-linen">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-taupe">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <div>
                <p className="font-serif text-lg text-espresso">Your bag is empty</p>
                <p className="mt-1 text-sm text-taupe">
                  Explore handcrafted bouquets, lamps, stems, and pots.
                </p>
              </div>
              <Link href="/shop" onClick={closeCart} className="btn-primary">
                Browse Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-linen">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-btn border border-linen"
                  >
                    <ProductVisual url={item.imageUrl} alt={item.title} />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium text-espresso hover:text-terracotta"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-taupe">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="p-1 text-taupe hover:text-danger"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-btn border border-linen bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-espresso hover:bg-cream"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.stockQty}
                          className="inline-flex h-8 w-8 items-center justify-center text-espresso hover:bg-cream disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-espresso">
                        {formatINR(item.unitPricePaise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-linen bg-white p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-taupe">Subtotal</span>
              <span className="font-semibold text-espresso">{formatINR(subtotalPaise)}</span>
            </div>
            <p className="mt-1 text-xs text-taupe">
              Shipping & COD charges calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-primary mt-4 w-full"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
