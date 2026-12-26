"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

interface VariantRow {
  id: string;
  sku: string;
  label: string;
  stockQty: number;
  productTitle: string;
  categoryName: string;
  lowStockThreshold: number;
}

interface LogRow {
  id: string;
  delta: number;
  reason: string;
  note: string;
  variantLabel: string;
  productTitle: string;
  createdAt: string;
}

export function AdminInventoryClient({
  initialVariants,
  initialLogs,
}: {
  initialVariants: VariantRow[];
  initialLogs: LogRow[];
}) {
  const [variants, setVariants] = useState(initialVariants);
  const [logs, setLogs] = useState(initialLogs);
  const [onlyLow, setOnlyLow] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function adjust(variantId: string, delta: number, reason: "RESTOCK" | "ADJUSTMENT") {
    setBusyId(variantId);
    setError(null);
    try {
      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId,
          delta,
          reason,
          note: delta > 0 ? "Quick restock from inventory panel" : "Manual stock adjustment",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not adjust stock.");
        return;
      }
      const target = variants.find((v) => v.id === variantId);
      setVariants((prev) =>
        prev.map((v) => (v.id === variantId ? { ...v, stockQty: data.variant.stockQty } : v))
      );
      if (target) {
        setLogs((prev) => [
          {
            id: data.log.id,
            delta,
            reason,
            note: data.log.note,
            variantLabel: target.label,
            productTitle: target.productTitle,
            createdAt: new Date().toISOString(),
          },
          ...prev.slice(0, 19),
        ]);
      }
    } catch {
      setError("Network error while updating stock.");
    } finally {
      setBusyId(null);
    }
  }

  const shown = onlyLow
    ? variants.filter((v) => v.stockQty <= v.lowStockThreshold)
    : variants;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Inventory</h1>
          <p className="mt-1 text-sm text-taupe">
            Track live variant stock counts, low-stock alerts, and audit ledger history.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-btn border border-linen bg-white px-4 py-2 text-sm font-medium text-espresso">
          <input
            type="checkbox"
            checked={onlyLow}
            onChange={(e) => setOnlyLow(e.target.checked)}
            className="accent-terracotta"
          />
          Show low stock only
        </label>
      </div>

      {error ? (
        <div className="rounded-btn border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-card border border-linen bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-linen bg-cream/60 text-xs font-semibold text-taupe">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product / Variant</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3 text-right">Quick Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linen">
            {shown.map((v) => {
              const isLow = v.stockQty <= v.lowStockThreshold;
              return (
                <tr key={v.id} className="hover:bg-cream/30">
                  <td className="px-4 py-3 font-mono text-xs text-taupe">{v.sku}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-espresso">{v.productTitle}</p>
                    <p className="text-xs text-taupe">{v.label}</p>
                  </td>
                  <td className="px-4 py-3 text-taupe">{v.categoryName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        v.stockQty === 0
                          ? "bg-danger/10 text-danger"
                          : isLow
                          ? "bg-warning/15 text-warning"
                          : "bg-sage-soft text-sage-dark"
                      }`}
                    >
                      {v.stockQty} units
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === v.id || v.stockQty <= 0}
                        onClick={() => adjust(v.id, -1, "ADJUSTMENT")}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-linen bg-white text-espresso hover:bg-cream disabled:opacity-40"
                        aria-label="Subtract 1"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() => adjust(v.id, 1, "RESTOCK")}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-linen bg-white text-espresso hover:bg-cream disabled:opacity-40"
                        aria-label="Add 1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() => adjust(v.id, 5, "RESTOCK")}
                        className="rounded-btn border border-linen bg-cream px-2.5 py-1.5 text-xs font-medium text-espresso hover:bg-sand disabled:opacity-40"
                      >
                        +5
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="rounded-card border border-linen bg-white p-5">
        <h2 className="font-serif text-lg font-medium text-espresso">Recent Stock Ledger</h2>
        {logs.length === 0 ? (
          <p className="mt-3 text-sm text-taupe">No stock movements recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-linen text-sm">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-medium text-espresso">{log.productTitle}</span>{" "}
                  <span className="text-xs text-taupe">({log.variantLabel})</span>
                  {log.note ? <p className="text-xs text-taupe">{log.note}</p> : null}
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-taupe">
                    {log.reason}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      log.delta > 0 ? "text-sage-dark" : "text-danger"
                    }`}
                  >
                    {log.delta > 0 ? `+${log.delta}` : log.delta}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
