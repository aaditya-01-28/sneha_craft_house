import React from "react";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/store-header";
import { StoreFooter } from "@/components/store-footer";
import { CartDrawer } from "@/components/cart-drawer";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader
        businessName={settings.businessName}
        announcementBar={settings.announcementBar}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <StoreFooter settings={settings} />
      <CartDrawer freeShippingThresholdPaise={settings.freeShippingThresholdPaise} />
      <WhatsAppFloat
        whatsappNumber={settings.whatsappNumber}
        businessName={settings.businessName}
      />
    </div>
  );
}
