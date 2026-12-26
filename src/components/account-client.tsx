"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Package,
  LogOut,
  ArrowRight,
  ExternalLink,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { ProductVisual } from "@/components/product-art";
import {
  formatINR,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  safeExternalUrl,
} from "@/lib/utils";

interface AccountOrder {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  totalPaise: number;
  city: string;
  state: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl: string;
  createdAt: string;
  items: Array<{
    titleSnapshot: string;
    variantSnapshot: string;
    quantity: number;
    lineTotalPaise: number;
  }>;
}

export function AccountClient({
  userName,
  userEmail,
  userPhone,
  orders,
}: {
  userName: string;
  userEmail: string;
  userPhone: string | null;
  orders: AccountOrder[];
}) {
  const router = useRouter();
  const { items, subtotalPaise, updateQuantity, removeItem, logoutCustomer } = useCart();

  async function handleLogout() {
    await logoutCustomer();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-6">
        <div>
          <h1 className="text-3xl font-medium text-espresso sm:text-4xl">
            Hi, {userName}
          </h1>
          <p className="mt-1 text-sm text-taupe">
            {userEmail} {userPhone ? `• ${userPhone}` : ""}
          </p>
        </div>
        <button type="button" onClick={handleLogout} className="btn-secondary">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Saved Bag Section */}
        <section className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-espresso">
              <ShoppingBag className="h-5 w-5 text-terracotta" />
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>

          <div className="rounded-card border border-linen bg-white p-5">
            {items.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-taupe">No items saved in your bag yet.</p>
                <Link href="/shop" className="btn-secondary mt-4">
                  Explore Shop
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-linen">
                  {items.map((item) => (
                    <li key={item.variantId} className="flex gap-3 py-3">
                      <Link
                        href={`/products/${item.slug}`}
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-btn border border-linen"
                      >
                        <ProductVisual url={item.imageUrl} alt={item.title} />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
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
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-btn border border-linen">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              className="h-7 w-7 flex items-center justify-center hover:bg-cream"
                              aria-label="Decrease"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[24px] text-center text-xs">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              disabled={item.quantity >= item.stockQty}
                              className="h-7 w-7 flex items-center justify-center hover:bg-cream disabled:opacity-40"
                              aria-label="Increase"
                            >
                              <Plus className="h-3 w-3" />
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

                <div className="mt-4 border-t border-linen pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-taupe">Bag Subtotal</span>
                    <span className="font-semibold text-espresso">{formatINR(subtotalPaise)}</span>
                  </div>
                  <Link href="/checkout" className="btn-primary mt-4 w-full">
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Placed Orders Section */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-espresso">
            <Package className="h-5 w-5 text-sage-dark" />
            Placed Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="rounded-card border border-linen bg-white p-10 text-center">
              <p className="text-sm text-taupe">
                You haven&apos;t placed an order under this account yet.
              </p>
              <Link href="/shop" className="btn-primary mt-4">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const trackUrl = safeExternalUrl(order.trackingUrl);
                return (
                  <div
                    key={order.id}
                    className="rounded-card border border-linen bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-linen pb-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-espresso">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-taupe">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          • {order.city}, {order.state}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-medium text-sage-dark">
                          {ORDER_STATUS_LABELS[order.orderStatus] ?? order.orderStatus}
                        </span>
                        <p className="mt-1 text-xs text-taupe">
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus} •{" "}
                          <strong className="text-espresso">{formatINR(order.totalPaise)}</strong>
                        </p>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-sm">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2 text-taupe">
                          <span>
                            <strong className="font-medium text-espresso">{item.titleSnapshot}</strong>{" "}
                            ({item.variantSnapshot}) × {item.quantity}
                          </span>
                          <span className="text-espresso">{formatINR(item.lineTotalPaise)}</span>
                        </li>
                      ))}
                    </ul>

                    {order.trackingNumber || trackUrl ? (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-btn bg-cream/70 px-3 py-2 text-xs">
                        <span className="text-taupe">
                          {order.courierName || "Courier"} • Tracking:{" "}
                          <strong className="font-mono text-espresso">{order.trackingNumber}</strong>
                        </span>
                        {trackUrl ? (
                          <a
                            href={trackUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-terracotta hover:underline"
                          >
                            Track live <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
