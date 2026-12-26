import React from "react";
import { notFound } from "next/navigation";
import { StoreShell } from "@/components/store-shell";
import { getStoreSettings } from "@/lib/settings";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getStoreSettings();

  const contentMap: Record<string, { title: string; sections: Array<{ h: string; p: string }> }> = {
    shipping: {
      title: "Shipping & Delivery Policy",
      sections: [
        {
          h: "Crafting & Dispatch Time",
          p: `Every order at ${settings.businessName} is handcrafted and carefully packed. Most orders are dispatched within ${settings.dispatchTimeline}.`,
        },
        {
          h: "PAN India Delivery",
          p: `We ship to serviceable pincodes across India. Standard delivery takes ${settings.deliveryTimeline} depending on your city and courier network.`,
        },
        {
          h: "Shipping Charges",
          p: `Flat shipping fee is ${formatINR(settings.flatShippingPaise)}. Orders of ${formatINR(settings.freeShippingThresholdPaise)} or above qualify for free shipping.`,
        },
      ],
    },
    "cod-returns": {
      title: "COD & Returns Policy",
      sections: [
        {
          h: "Cash on Delivery (COD)",
          p: `COD is available on orders between ${formatINR(settings.codMinOrderPaise)} and ${formatINR(settings.codMaxOrderPaise)}. A COD handling fee of ${formatINR(settings.codFeePaise)} applies per order. Please confirm your phone number accurately so we can verify your order before dispatch.`,
        },
        {
          h: "Returns & Transit Damage",
          p: "Because pipe cleaner flowers and botanical art are handmade to order, we do not accept general returns for change of mind. However, if your item arrives damaged in transit, please share an unboxing video/photo via our Helpdesk within 48 hours of delivery for a free replacement.",
        },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      sections: [
        {
          h: "Data We Collect",
          p: "We collect only the contact and shipping details needed to craft, confirm, deliver, and support your order (name, phone number, email if provided, and delivery address).",
        },
        {
          h: "How We Protect It",
          p: "We never sell your personal information. Order lookup requires both your order number and registered mobile number. You may request deletion or correction of your support or contact details anytime through our Helpdesk.",
        },
      ],
    },
  };

  const doc = contentMap[slug];
  if (!doc) notFound();

  return (
    <StoreShell>
      <article className="container-page max-w-3xl py-12 sm:py-16">
        <h1 className="text-3xl font-medium text-espresso sm:text-4xl">{doc.title}</h1>
        <div className="mt-8 space-y-6">
          {doc.sections.map((s) => (
            <section key={s.h} className="rounded-card border border-linen bg-white p-6">
              <h2 className="font-serif text-xl font-medium text-espresso">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed text-taupe">{s.p}</p>
            </section>
          ))}
        </div>
      </article>
    </StoreShell>
  );
}
