import React from "react";
import Link from "next/link";
import { Mail, MessageCircle, Instagram } from "lucide-react";
import { StoreSettings } from "@/lib/settings";
import { buildWhatsAppUrl, formatWhatsAppDisplay, safeExternalUrl } from "@/lib/utils";

interface StoreFooterProps {
  settings: StoreSettings;
}

export function StoreFooter({ settings }: StoreFooterProps) {
  const igUrl = safeExternalUrl(settings.instagramUrl);
  const pinUrl = safeExternalUrl(settings.pinterestUrl);
  const ytUrl = safeExternalUrl(settings.youtubeUrl);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.businessName}! I have a query about an order or product.`
  );
  const waDisplay = settings.whatsappNumber
    ? formatWhatsAppDisplay(settings.whatsappNumber)
    : "";

  return (
    <footer className="mt-auto border-t border-linen bg-cream">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/brand/logo-mark.png"
              alt={settings.businessName}
              className="h-14 w-14 rounded-full border border-linen bg-ivory object-contain p-0.5"
            />
            <span className="font-serif text-xl font-medium text-espresso">
              {settings.businessName}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-taupe">
            Handcrafted pipe cleaner flowers, everlasting bouquets, lamps, and
            botanical home accents — made with care and delivered across India.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {igUrl ? (
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-linen bg-ivory text-espresso transition hover:border-terracotta hover:text-terracotta"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
            ) : null}
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-linen bg-ivory text-espresso transition hover:border-sage hover:text-sage-dark"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            ) : null}
            {settings.supportEmail ? (
              <a
                href={`mailto:${settings.supportEmail}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-linen bg-ivory text-espresso transition hover:border-terracotta hover:text-terracotta"
                aria-label="Email support"
              >
                <Mail className="h-4 w-4" />
              </a>
            ) : null}
          </div>
          {waUrl && waDisplay ? (
            <p className="text-xs text-taupe">
              WhatsApp:{" "}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-espresso hover:text-[#1F6E43] hover:underline"
              >
                {waDisplay}
              </a>
            </p>
          ) : null}
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-espresso">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-taupe">
            <li><Link href="/shop?category=bouquets" className="hover:text-espresso">Bouquets</Link></li>
            <li><Link href="/shop?category=flower-pots" className="hover:text-espresso">Flower Pots</Link></li>
            <li><Link href="/shop?category=flower-stems" className="hover:text-espresso">Flower Stems</Link></li>
            <li><Link href="/shop?category=flower-lamps" className="hover:text-espresso">Flower Lamps</Link></li>
            <li><Link href="/shop?category=home-decor" className="hover:text-espresso">Home Decor</Link></li>
            <li><Link href="/shop?category=keychains" className="hover:text-espresso">Keychains</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-espresso">Customer Care</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-taupe">
            <li><Link href="/track-order" className="hover:text-espresso">Track Your Order</Link></li>
            <li><Link href="/support" className="hover:text-espresso">Helpdesk & Custom Orders</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-espresso">Shipping & Delivery</Link></li>
            <li><Link href="/policies/cod-returns" className="hover:text-espresso">COD & Returns Policy</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-espresso">Privacy Policy</Link></li>
            {pinUrl ? (
              <li><a href={pinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-espresso">Pinterest</a></li>
            ) : null}
            {ytUrl ? (
              <li><a href={ytUrl} target="_blank" rel="noopener noreferrer" className="hover:text-espresso">YouTube</a></li>
            ) : null}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-espresso">Shipping & Payments</h3>
          <p className="mt-4 text-sm leading-relaxed text-taupe">
            We craft orders in {settings.dispatchTimeline} and ship PAN India ({settings.deliveryTimeline}).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-linen bg-ivory px-3 py-1 text-xs font-medium text-espresso">
              Cash on Delivery
            </span>
            <span className="rounded-full border border-linen bg-ivory px-3 py-1 text-xs font-medium text-taupe">
              PAN India Shipping
            </span>
            <span className="rounded-full border border-linen bg-ivory px-3 py-1 text-xs font-medium text-taupe">
              UPI Prepaid Soon
            </span>
          </div>
          <div className="mt-5">
            <Link href="/admin" className="text-xs text-taupe underline-offset-4 hover:text-espresso hover:underline">
              Admin Panel
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-linen py-5 text-center text-xs text-taupe">
        © {new Date().getFullYear()} {settings.businessName}. Handcrafted in India.
      </div>
    </footer>
  );
}
