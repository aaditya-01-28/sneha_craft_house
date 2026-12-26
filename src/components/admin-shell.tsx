"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/queries", label: "Helpdesk", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-espresso text-ivory">
      <div>
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <img
            src="/brand/logo-mark.png"
            alt="Sneha's Craft House"
            className="h-11 w-11 rounded-full bg-ivory object-contain p-0.5"
          />
          <div>
            <p className="font-serif text-base font-medium leading-tight">
              Sneha&apos;s Craft
            </p>
            <p className="text-[11px] text-ivory/65">Admin Panel</p>
          </div>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex min-h-[42px] items-center gap-3 rounded-btn px-3.5 text-sm font-medium transition",
                  active
                    ? "bg-terracotta text-ivory"
                    : "text-ivory/80 hover:bg-white/10 hover:text-ivory"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex min-h-[40px] items-center gap-3 rounded-btn px-3.5 text-xs font-medium text-ivory/75 hover:bg-white/10 hover:text-ivory"
        >
          <ExternalLink className="h-4 w-4" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[40px] w-full items-center gap-3 rounded-btn px-3.5 text-xs font-medium text-ivory/75 hover:bg-white/10 hover:text-ivory"
        >
          <LogOut className="h-4 w-4" />
          Sign Out ({adminName})
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
          />
          <aside className="relative z-10 h-full w-64">{sidebarContent}</aside>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-linen bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-linen text-espresso"
            aria-label="Open admin menu"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-serif text-base font-medium text-espresso">
            Admin Panel
          </span>
          <div className="w-10" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
