"use client";

import React, { useState } from "react";
import { Check, Save } from "lucide-react";
import type { StoreSettings } from "@/lib/settings";

export function AdminSettingsClient({ initial }: { initial: StoreSettings }) {
  const [businessName, setBusinessName] = useState(initial.businessName);
  const [announcementBar, setAnnouncementBar] = useState(initial.announcementBar);
  const [instagramUrl, setInstagramUrl] = useState(initial.instagramUrl);
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsappNumber);
  const [supportEmail, setSupportEmail] = useState(initial.supportEmail);
  const [pinterestUrl, setPinterestUrl] = useState(initial.pinterestUrl);
  const [youtubeUrl, setYoutubeUrl] = useState(initial.youtubeUrl);
  const [dispatchTimeline, setDispatchTimeline] = useState(initial.dispatchTimeline);
  const [deliveryTimeline, setDeliveryTimeline] = useState(initial.deliveryTimeline);
  const [flatShippingRupees, setFlatShippingRupees] = useState(String(initial.flatShippingPaise / 100));
  const [freeShippingThresholdRupees, setFreeShippingThresholdRupees] = useState(
    String(initial.freeShippingThresholdPaise / 100)
  );
  const [codEnabled, setCodEnabled] = useState(initial.codEnabled);
  const [codFeeRupees, setCodFeeRupees] = useState(String(initial.codFeePaise / 100));
  const [codMinOrderRupees, setCodMinOrderRupees] = useState(String(initial.codMinOrderPaise / 100));
  const [codMaxOrderRupees, setCodMaxOrderRupees] = useState(String(initial.codMaxOrderPaise / 100));
  const [razorpayEnabled, setRazorpayEnabled] = useState(initial.razorpayEnabled);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          announcementBar,
          instagramUrl,
          whatsappNumber,
          supportEmail,
          pinterestUrl,
          youtubeUrl,
          dispatchTimeline,
          deliveryTimeline,
          flatShippingRupees: Number(flatShippingRupees),
          freeShippingThresholdRupees: Number(freeShippingThresholdRupees),
          codEnabled,
          codFeeRupees: Number(codFeeRupees),
          codMinOrderRupees: Number(codMinOrderRupees),
          codMaxOrderRupees: Number(codMaxOrderRupees),
          razorpayEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save settings.");
        return;
      }
      setSavedMsg("Settings saved! Storefront & checkout updated.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Store Settings</h1>
        <p className="mt-1 text-sm text-taupe">
          Update your social links, WhatsApp number, PAN India shipping rates, and COD rules anytime.
        </p>
      </div>

      {error ? (
        <div className="rounded-btn border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}
      {savedMsg ? (
        <div className="flex items-center gap-2 rounded-btn border border-sage/30 bg-sage-soft px-4 py-3 text-sm text-sage-dark">
          <Check className="h-4 w-4" />
          {savedMsg}
        </div>
      ) : null}

      <section className="rounded-card border border-linen bg-white p-6 space-y-4">
        <h2 className="font-serif text-lg font-medium text-espresso">Brand & Social Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Business Name</label>
            <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Support Email</label>
            <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-espresso">Top Announcement Bar</label>
            <input value={announcementBar} onChange={(e) => setAnnouncementBar(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Instagram URL</label>
            <input value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} className="input-field" placeholder="https://instagram.com/..." />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">WhatsApp Number (with 91)</label>
            <input value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className="input-field" placeholder="919876543210" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Pinterest URL</label>
            <input value={pinterestUrl} onChange={(e) => setPinterestUrl(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">YouTube URL</label>
            <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className="input-field" />
          </div>
        </div>
      </section>

      <section className="rounded-card border border-linen bg-white p-6 space-y-4">
        <h2 className="font-serif text-lg font-medium text-espresso">PAN India Shipping & COD Rules</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Dispatch Timeline</label>
            <input value={dispatchTimeline} onChange={(e) => setDispatchTimeline(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Delivery Timeline</label>
            <input value={deliveryTimeline} onChange={(e) => setDeliveryTimeline(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Flat Shipping Fee (₹)</label>
            <input type="number" min={0} value={flatShippingRupees} onChange={(e) => setFlatShippingRupees(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Free Shipping Above (₹)</label>
            <input type="number" min={0} value={freeShippingThresholdRupees} onChange={(e) => setFreeShippingThresholdRupees(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">COD Handling Fee (₹)</label>
            <input type="number" min={0} value={codFeeRupees} onChange={(e) => setCodFeeRupees(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Min COD Order (₹)</label>
            <input type="number" min={0} value={codMinOrderRupees} onChange={(e) => setCodMinOrderRupees(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-espresso">Max COD Order (₹)</label>
            <input type="number" min={0} value={codMaxOrderRupees} onChange={(e) => setCodMaxOrderRupees(e.target.value)} className="input-field" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-espresso">
            <input type="checkbox" checked={codEnabled} onChange={(e) => setCodEnabled(e.target.checked)} className="accent-espresso" />
            Cash on Delivery Enabled
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-taupe">
            <input type="checkbox" checked={razorpayEnabled} onChange={(e) => setRazorpayEnabled(e.target.checked)} className="accent-espresso" />
            Razorpay Prepaid (requires RAZORPAY_ENABLED=true env)
          </label>
        </div>
      </section>

      <button type="submit" disabled={saving} className="btn-primary">
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
