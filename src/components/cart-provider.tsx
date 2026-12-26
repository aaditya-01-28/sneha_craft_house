"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  title: string;
  variantLabel: string;
  unitPricePaise: number;
  imageUrl: string;
  stockQty: number;
  quantity: number;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface CartContextValue {
  items: CartItem[];
  user: CustomerUser | null;
  authReady: boolean;
  isOpen: boolean;
  totalItems: number;
  subtotalPaise: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  refreshAccountAndMergeCart: () => Promise<void>;
  logoutCustomer: () => Promise<void>;
}

const STORAGE_KEY = "sch_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const skipNextSyncRef = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const refreshAccountAndMergeCart = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = await meRes.json();
      if (!meData?.user) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      setUser(meData.user);

      let localItems: CartItem[] = [];
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) localItems = parsed;
        }
      } catch {
        // ignore
      }

      const syncRes =
        localItems.length > 0
          ? await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items: localItems.map((i) => ({
                  variantId: i.variantId,
                  quantity: i.quantity,
                })),
              }),
            })
          : await fetch("/api/cart", { cache: "no-store" });

      if (syncRes.ok) {
        const syncData = await syncRes.json();
        if (Array.isArray(syncData.items)) {
          skipNextSyncRef.current = true;
          setItems(syncData.items);
        }
      }
    } catch {
      // Ignore network failure during initial hydration
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    refreshAccountAndMergeCart();
  }, [refreshAccountAndMergeCart]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }

    if (!user || !authReady) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      }),
    }).catch(() => {});
  }, [items, hydrated, user, authReady]);

  const logoutCustomer = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.variantId === incoming.variantId);
      if (existing) {
        const nextQty = Math.min(incoming.stockQty, existing.quantity + quantity);
        return prev.map((item) =>
          item.variantId === incoming.variantId
            ? { ...item, ...incoming, quantity: Math.max(1, nextQty) }
            : item
        );
      }
      return [
        ...prev,
        {
          ...incoming,
          quantity: Math.max(1, Math.min(incoming.stockQty, quantity)),
        },
      ];
    });
    setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.variantId !== variantId);
      }
      return prev.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(item.stockQty, quantity) }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        user,
        authReady,
        isOpen,
        totalItems,
        subtotalPaise,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshAccountAndMergeCart,
        logoutCustomer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
