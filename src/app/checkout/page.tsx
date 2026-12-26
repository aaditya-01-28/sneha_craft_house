import React from "react";
import { getStoreSettings } from "@/lib/settings";
import { StoreShell } from "@/components/store-shell";
import { CheckoutClient } from "@/components/checkout-client";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getStoreSettings();

  return (
    <StoreShell>
      <div className="container-page py-10 sm:py-14">
        <div className="mb-8">
          <h1 className="text-3xl font-medium text-espresso sm:text-4xl">Checkout</h1>
          <p className="mt-1 text-sm text-taupe">
            Fast Cash on Delivery checkout for PAN India orders.
          </p>
        </div>
        <CheckoutClient settings={settings} />
      </div>
    </StoreShell>
  );
}
