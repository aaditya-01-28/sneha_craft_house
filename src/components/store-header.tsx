"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Menu, X, User } from "lucide-react";
import { useCart } from "@/components/cart-provider";

interface StoreHeaderProps {
  businessName: string;
  announcementBar: string;
}

const NAV_LINKS = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=bouquets", label: "Bouquets" },
  { href: "/shop?category=flower-lamps", label: "Flower Lamps" },
  { href: "/shop?category=flower-pots", label: "Flower Pots" },
  { href: "/track-order", label: "Track Order" },
  { href: "/support", label: "Helpdesk" },
];

export function StoreHeader({ businessName, announcementBar }: StoreHeaderProps) {
  const { totalItems, openCart, user } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-linen bg-ivory/95 backdrop-blur">
      {announcementBar ? (
        <div className="bg-espresso px-4 py-1.5 text-center text-xs font-medium tracking-wide text-ivory">
          {announcementBar}
        </div>
      ) : null}

      <div className="container-page flex h-[74px] items-center justify-between gap-4 sm:h-[84px]">
        <Link
          href="/"
          className="flex items-center gap-3 min-h-[48px] focus-visible:rounded"
          aria-label={businessName}
        >
          <img
            src="/brand/logo-mark.png"
            alt={`${businessName} logo`}
            className="h-12 w-12 shrink-0 rounded-full border border-linen bg-ivory object-contain p-0.5 sm:h-14 sm:w-14"
          />
          <span className="font-serif text-lg font-medium tracking-tight text-espresso sm:text-xl lg:text-2xl">
            {businessName}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-espresso/85 transition-colors hover:text-terracotta"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={user ? "/account" : "/login"}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-btn border border-linen bg-white px-3 text-sm font-medium text-espresso transition hover:border-espresso/40"
            aria-label={user ? "My account" : "Sign in"}
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">
              {user ? user.name.split(" ")[0] : "Login"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-btn border border-linen bg-white px-3 text-sm font-medium text-espresso transition hover:border-espresso/40"
            aria-label={`Open shopping bag with ${totalItems} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            {totalItems > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-semibold text-ivory">
                {totalItems}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-btn border border-linen bg-white text-espresso lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile"
          className="border-t border-linen bg-ivory px-4 pb-6 pt-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-btn px-3 text-base font-medium text-espresso transition hover:bg-cream"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-btn px-3 text-base font-medium text-terracotta transition hover:bg-cream"
            >
              {user ? `My Account (${user.name})` : "Login / Sign Up"}
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
