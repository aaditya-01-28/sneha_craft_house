"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatINR } from "@/lib/utils";
import { INDIAN_STATES } from "@/lib/validation";
import { ProductVisual } from "@/components/product-art";

interface CheckoutClientProps {
  settings: {
    flatShippingPaise: number;
    freeShippingThresholdPaise: number;
    codEnabled: boolean;
    codFeePaise: number;
    codMinOrderPaise: number;
    codMaxOrderPaise: number;
    razorpayEnabled: boolean;
    dispatchTimeline: string;
    deliveryTimeline: string;
    whatsappNumber: string;
  };
}

interface PlacedOrder {
  orderNumber: string;
  subtotalPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  city: string;
  state: string;
  confirmationEmailStatus?: string;
}

export function CheckoutClient({ settings }: CheckoutClientProps) {
  const { items, subtotalPaise, clearCart, user } = useCart();

  const [customerName, setCustomerName] = useState(user?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? "");
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? "");
  const [shippingAddress, setShippingAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pincode, setPincode] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "RAZORPAY">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  const idempotencyKey = useMemo(
    () => `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    []
  );

  const shippingPaise =
    subtotalPaise >= settings.freeShippingThresholdPaise ? 0 : settings.flatShippingPaise;
  const codFeePaise = paymentMethod === "COD" ? settings.codFeePaise : 0;
  const totalPaise = subtotalPaise + shippingPaise + codFeePaise;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          landmark,
          city,
          state,
          pincode,
          giftNote,
          paymentMethod,
          idempotencyKey,
          website: "",
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your order details.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setPlacedOrder(data.order);
      clearCart();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    const waDigits = settings.whatsappNumber.replace(/\D/g, "");
    const waMsg = encodeURIComponent(
      `Hi Sneha's Craft House! I just placed COD order ${placedOrder.orderNumber} for ${formatINR(placedOrder.totalPaise)}. Please confirm my order.`
    );
    const waUrl = waDigits ? `https://wa.me/${waDigits}?text=${waMsg}` : "";

    return (
      <div className="mx-auto max-w-xl rounded-card border border-linen bg-white p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-3xl font-medium text-espresso">Order received!</h1>
        <p className="mt-2 text-sm text-taupe">
          Thank you for supporting handcrafted art. Save your order number below to
          track dispatch and delivery across India.
        </p>

        <div className="mt-6 rounded-btn border border-linen bg-cream/60 p-4 text-left text-sm">
          <div className="flex justify-between py-1">
            <span className="text-taupe">Order number</span>
            <span className="font-mono font-semibold text-espresso">
              {placedOrder.orderNumber}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-taupe">Payment</span>
            <span className="font-medium text-espresso">
              Cash on Delivery ({formatINR(placedOrder.totalPaise)})
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-taupe">Destination</span>
            <span className="font-medium text-espresso">
              {placedOrder.city}, {placedOrder.state}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-taupe">Dispatch</span>
            <span className="font-medium text-espresso">{settings.dispatchTimeline}</span>
          </div>
          {placedOrder.confirmationEmailStatus === "SENT" ||
          placedOrder.confirmationEmailStatus === "LOGGED_DEV" ? (
            <div className="flex justify-between py-1">
              <span className="text-taupe">Confirmation Email</span>
              <span className="font-medium text-sage-dark">
                {placedOrder.confirmationEmailStatus === "SENT"
                  ? "Sent to your email"
                  : "Queued (dev preview logged)"}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-terracotta"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm on WhatsApp
            </a>
          ) : null}
          <Link href="/track-order" className="btn-primary">
            Track This Order
          </Link>
          <Link href="/shop" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-card border border-linen bg-white p-10 text-center">
        <h1 className="text-2xl font-medium text-espresso">Your bag is empty</h1>
        <p className="mt-2 text-sm text-taupe">
          Add a bouquet, pot, stem, or flower lamp before checking out.
        </p>
        <Link href="/shop" className="btn-primary mt-6">
          Explore Collection
        </Link>
      </div>
    );
  }

  const belowCodMin = paymentMethod === "COD" && subtotalPaise < settings.codMinOrderPaise;
  const aboveCodMax = paymentMethod === "COD" && subtotalPaise > settings.codMaxOrderPaise;

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-card border border-linen bg-white p-6">
          <h2 className="text-xl font-medium text-espresso">Delivery details</h2>
          <p className="mt-1 text-xs text-taupe">
            We ship PAN India in {settings.deliveryTimeline}.
          </p>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-btn border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className="mb-1.5 block text-xs font-medium text-espresso">
                Full name *
              </label>
              <input
                id="customerName"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="input-field"
                placeholder="e.g., Priya Verma"
              />
              {fieldErrors.customerName ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.customerName[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="customerPhone" className="mb-1.5 block text-xs font-medium text-espresso">
                Mobile number (10 digits) *
              </label>
              <input
                id="customerPhone"
                type="tel"
                inputMode="numeric"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="input-field"
                placeholder="9876543210"
              />
              {fieldErrors.customerPhone ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.customerPhone[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="customerEmail" className="mb-1.5 block text-xs font-medium text-espresso">
                Email (optional)
              </label>
              <input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
              {fieldErrors.customerEmail ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.customerEmail[0]}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="shippingAddress" className="mb-1.5 block text-xs font-medium text-espresso">
                House / Flat no., Building, Street, Area *
              </label>
              <textarea
                id="shippingAddress"
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="input-field py-2.5"
                placeholder="Flat 402, Green Residency, MG Road"
              />
              {fieldErrors.shippingAddress ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.shippingAddress[0]}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="landmark" className="mb-1.5 block text-xs font-medium text-espresso">
                Landmark (optional)
              </label>
              <input
                id="landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="input-field"
                placeholder="Near City Park"
              />
            </div>

            <div>
              <label htmlFor="city" className="mb-1.5 block text-xs font-medium text-espresso">
                City / Town *
              </label>
              <input
                id="city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input-field"
                placeholder="Pune"
              />
              {fieldErrors.city ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.city[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="pincode" className="mb-1.5 block text-xs font-medium text-espresso">
                Pincode *
              </label>
              <input
                id="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                className="input-field"
                placeholder="411001"
              />
              {fieldErrors.pincode ? (
                <p className="mt-1 text-xs text-danger">{fieldErrors.pincode[0]}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="state" className="mb-1.5 block text-xs font-medium text-espresso">
                State *
              </label>
              <select
                id="state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="input-field"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="giftNote" className="mb-1.5 block text-xs font-medium text-espresso">
                Free gift card note (optional)
              </label>
              <textarea
                id="giftNote"
                rows={2}
                maxLength={250}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                className="input-field py-2.5"
                placeholder="Happy Birthday! Hope these never fade..."
              />
            </div>
          </div>
        </div>

        <div className="rounded-card border border-linen bg-white p-6">
          <h2 className="text-xl font-medium text-espresso">Payment method</h2>
          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-btn border border-espresso bg-cream/60 p-4">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
                className="mt-1 accent-espresso"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-espresso">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-0.5 text-xs text-taupe">
                  Pay in cash or UPI directly to the courier when your parcel arrives.
                  {settings.codFeePaise > 0
                    ? ` COD handling fee: ${formatINR(settings.codFeePaise)}.`
                    : " No extra COD fee."}
                </p>
              </div>
            </label>

            <div className="flex items-start gap-3 rounded-btn border border-linen bg-ivory p-4 opacity-70">
              <input type="radio" disabled className="mt-1" />
              <div className="flex-1">
                <p className="flex items-center gap-2 text-sm font-medium text-espresso">
                  Online Prepaid (UPI / Cards / NetBanking)
                  <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-taupe">
                    Coming Soon
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-taupe">
                  Secure Razorpay gateway is ready to be activated in a future update.
                </p>
              </div>
            </div>
          </div>

          {belowCodMin ? (
            <p className="mt-3 text-xs text-danger">
              Minimum order value for COD is {formatINR(settings.codMinOrderPaise)}.
            </p>
          ) : null}
          {aboveCodMax ? (
            <p className="mt-3 text-xs text-danger">
              Maximum order value for COD is {formatINR(settings.codMaxOrderPaise)}. Contact
              our Helpdesk for bulk orders.
            </p>
          ) : null}
        </div>
      </div>

      {/* Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-28 rounded-card border border-linen bg-white p-6 shadow-soft">
          <h2 className="text-xl font-medium text-espresso">Order summary</h2>
          <ul className="mt-4 divide-y divide-linen">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-3 py-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-btn border border-linen">
                  <ProductVisual url={item.imageUrl} alt={item.title} />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-medium text-espresso">{item.title}</p>
                  <p className="text-xs text-taupe">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium text-espresso">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-linen pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-taupe">Subtotal</span>
              <span className="text-espresso">{formatINR(subtotalPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">PAN India Shipping</span>
              <span className={shippingPaise === 0 ? "font-medium text-sage-dark" : "text-espresso"}>
                {shippingPaise === 0 ? "FREE" : formatINR(shippingPaise)}
              </span>
            </div>
            {codFeePaise > 0 ? (
              <div className="flex justify-between">
                <span className="text-taupe">COD Handling Fee</span>
                <span className="text-espresso">{formatINR(codFeePaise)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-linen pt-3 text-base font-semibold text-espresso">
              <span>Total Payable</span>
              <span>{formatINR(totalPaise)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || belowCodMin || aboveCodMax}
            className="btn-primary mt-6 w-full"
          >
            {submitting
              ? "Placing your order..."
              : `Place COD Order • ${formatINR(totalPaise)}`}
          </button>

          <div className="mt-4 flex flex-col gap-2 text-xs text-taupe">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Totals are verified securely on our server before saving.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              Free shipping on orders above {formatINR(settings.freeShippingThresholdPaise)}.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Every bouquet is packed in sturdy protective boxes.
            </span>
          </div>
        </div>
      </div>
    </form>
  );
}
