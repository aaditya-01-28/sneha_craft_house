"use client";

import React, { useState } from "react";
import { Search, Package, Truck, ExternalLink } from "lucide-react";
import { formatINR, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, safeExternalUrl } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  city: string;
  state: string;
  pincode: string;
  totalPaise: number;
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

const TIMELINE = ["NEW", "COD_CONFIRMED", "PACKING", "SHIPPED", "DELIVERED"];

export default function TrackOrderClient() {
  const [orderNumber, setOrderNumber] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, customerPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find matching order.");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = order ? TIMELINE.indexOf(order.orderStatus) : -1;
  const safeTrackUrl = order ? safeExternalUrl(order.trackingUrl) : "";

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <form
        onSubmit={handleLookup}
        className="rounded-card border border-linen bg-white p-6 shadow-soft"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="orderNumber" className="mb-1.5 block text-xs font-medium text-espresso">
              Order Number *
            </label>
            <input
              id="orderNumber"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="input-field font-mono uppercase"
              placeholder="SCH-2026-XXXXX"
            />
          </div>
          <div>
            <label htmlFor="customerPhone" className="mb-1.5 block text-xs font-medium text-espresso">
              Registered Mobile Number *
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
          </div>
        </div>
        {error ? (
          <p role="alert" className="mt-4 rounded-btn border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={loading} className="btn-primary mt-5 w-full">
          <Search className="h-4 w-4" />
          {loading ? "Checking status..." : "Track Order"}
        </button>
      </form>

      {order ? (
        <div className="rounded-card border border-linen bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-linen pb-4">
            <div>
              <p className="text-xs text-taupe">Order</p>
              <h2 className="font-mono text-xl font-semibold text-espresso">
                {order.orderNumber}
              </h2>
              <p className="mt-1 text-xs text-taupe">
                {order.city}, {order.state} – {order.pincode}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage-dark">
                {ORDER_STATUS_LABELS[order.orderStatus] ?? order.orderStatus}
              </span>
              <p className="mt-2 text-xs text-taupe">
                {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus} •{" "}
                <strong className="text-espresso">{formatINR(order.totalPaise)}</strong>
              </p>
            </div>
          </div>

          {currentIdx >= 0 ? (
            <div className="my-6 grid grid-cols-5 gap-2">
              {TIMELINE.map((step, idx) => (
                <div key={step} className="text-center">
                  <div
                    className={`mx-auto h-2 w-full rounded-full ${
                      idx <= currentIdx ? "bg-sage" : "bg-linen"
                    }`}
                  />
                  <p
                    className={`mt-2 text-[10px] font-medium sm:text-xs ${
                      idx <= currentIdx ? "text-espresso" : "text-taupe"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[step]}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {order.trackingNumber || order.courierName ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-btn bg-cream/70 p-4 text-sm">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 text-terracotta" />
                <div>
                  <p className="font-medium text-espresso">
                    {order.courierName || "Courier Assigned"}
                  </p>
                  <p className="font-mono text-xs text-taupe">
                    AWB / Tracking: {order.trackingNumber || "Updating shortly"}
                  </p>
                </div>
              </div>
              {safeTrackUrl ? (
                <a
                  href={safeTrackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Live Tracking
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : null}

          <div>
            <h3 className="flex items-center gap-1.5 font-sans text-sm font-semibold text-espresso">
              <Package className="h-4 w-4 text-taupe" />
              Items in this order
            </h3>
            <ul className="mt-3 divide-y divide-linen text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between py-2.5">
                  <div>
                    <p className="font-medium text-espresso">{item.titleSnapshot}</p>
                    <p className="text-xs text-taupe">
                      {item.variantSnapshot} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-espresso">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
