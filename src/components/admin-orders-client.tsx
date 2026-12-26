"use client";

import React, { useState } from "react";
import { X, Printer } from "lucide-react";
import { formatINR, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  giftNote: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalPaise: number;
  courierName: string;
  trackingNumber: string;
  trackingUrl: string;
  adminNotes: string;
  createdAt: string;
  items: Array<{
    titleSnapshot: string;
    variantSnapshot: string;
    quantity: number;
    lineTotalPaise: number;
  }>;
}

const STATUSES = ["NEW", "COD_CONFIRMED", "PACKING", "SHIPPED", "DELIVERED", "CANCELLED", "RTO"];

export function AdminOrdersClient({ initialOrders }: { initialOrders: AdminOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [status, setStatus] = useState("NEW");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);

  function openOrder(o: AdminOrder) {
    setSelected(o);
    setStatus(o.orderStatus);
    setCourierName(o.courierName);
    setTrackingNumber(o.trackingNumber);
    setTrackingUrl(o.trackingUrl);
    setAdminNotes(o.adminNotes);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: status,
          courierName,
          trackingNumber,
          trackingUrl,
          adminNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        const updated: AdminOrder = {
          ...selected,
          orderStatus: data.order.orderStatus,
          paymentStatus: data.order.paymentStatus,
          courierName: data.order.courierName,
          trackingNumber: data.order.trackingNumber,
          trackingUrl: data.order.trackingUrl,
          adminNotes: data.order.adminNotes,
        };
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        setSelected(updated);
      }
    } finally {
      setSaving(false);
    }
  }

  const shown =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.orderStatus === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-taupe">
            Confirm COD orders, update dispatch tracking, and cancel/RTO with automatic stock restoration.
          </p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-48"
        >
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-card border border-linen bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-linen bg-cream/60 text-xs font-semibold text-taupe">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linen">
            {shown.map((o) => (
              <tr
                key={o.id}
                onClick={() => openOrder(o)}
                className="cursor-pointer hover:bg-cream/40"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-espresso">
                  {o.orderNumber}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-espresso">{o.customerName}</p>
                  <p className="text-xs text-taupe">{o.customerPhone}</p>
                </td>
                <td className="px-4 py-3 text-xs text-taupe">
                  {o.city}, {o.state} ({o.pincode})
                </td>
                <td className="px-4 py-3 text-xs text-taupe">
                  {o.paymentMethod} • {PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-medium text-sage-dark">
                    {ORDER_STATUS_LABELS[o.orderStatus] ?? o.orderStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-espresso">
                  {formatINR(o.totalPaise)}
                </td>
              </tr>
            ))}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-taupe">
                  No orders in this status yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-espresso/45 p-4 py-10">
          <div className="w-full max-w-xl rounded-card bg-ivory p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-linen pb-4">
              <div>
                <p className="font-mono text-lg font-semibold text-espresso">
                  {selected.orderNumber}
                </p>
                <p className="text-xs text-taupe">
                  {selected.customerName} • {selected.customerPhone}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-secondary px-3 py-1.5 text-xs min-h-[36px]"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-btn p-1.5 text-taupe hover:bg-cream"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-btn border border-linen bg-white p-3.5">
                <p className="text-xs font-semibold text-espresso">Shipping Address</p>
                <p className="mt-1 text-taupe">
                  {selected.shippingAddress}
                  {selected.landmark ? `, ${selected.landmark}` : ""}
                  <br />
                  {selected.city}, {selected.state} – {selected.pincode}
                </p>
                {selected.giftNote ? (
                  <p className="mt-2 rounded bg-terracotta-soft px-2.5 py-1.5 text-xs text-espresso">
                    Gift Note: &ldquo;{selected.giftNote}&rdquo;
                  </p>
                ) : null}
              </div>

              <div className="rounded-btn border border-linen bg-white p-3.5">
                <p className="text-xs font-semibold text-espresso">Items ({formatINR(selected.totalPaise)})</p>
                <ul className="mt-2 space-y-1 text-xs text-taupe">
                  {selected.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {item.titleSnapshot} ({item.variantSnapshot}) × {item.quantity}
                      </span>
                      <span className="font-medium text-espresso">
                        {formatINR(item.lineTotalPaise)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <form onSubmit={handleSave} className="space-y-3 border-t border-linen pt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-espresso">Order Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-espresso">Courier Name</label>
                    <input value={courierName} onChange={(e) => setCourierName(e.target.value)} className="input-field" placeholder="Delhivery / DTDC" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-espresso">AWB / Tracking No.</label>
                    <input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} className="input-field font-mono text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-espresso">Tracking URL</label>
                    <input value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} className="input-field text-xs" placeholder="https://..." />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Internal Notes</label>
                  <textarea rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className="input-field py-2 text-xs" placeholder="COD confirmed on call..." />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setSelected(null)} className="btn-secondary">
                    Close
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? "Saving..." : "Update Order"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
