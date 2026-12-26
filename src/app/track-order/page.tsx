import React from "react";
import { StoreShell } from "@/components/store-shell";
import TrackOrderClient from "@/components/track-order-client";

export default function TrackOrderPage() {
  return (
    <StoreShell>
      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-3xl font-medium text-espresso sm:text-4xl">
            Track your order
          </h1>
          <p className="mt-2 text-sm text-taupe sm:text-base">
            Enter your order number and the mobile number used at checkout to see
            live crafting and shipping updates.
          </p>
        </div>
        <TrackOrderClient />
      </section>
    </StoreShell>
  );
}
