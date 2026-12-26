"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { PasswordInput } from "@/components/password-input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md rounded-card border border-linen bg-white p-8 shadow-soft">
        <div className="flex flex-col items-center text-center">
          <img
            src="/brand/logo-mark.png"
            alt="Sneha's Craft House"
            className="h-20 w-20 rounded-full border border-linen bg-ivory object-contain p-1"
          />
          <h1 className="mt-4 font-serif text-2xl font-medium text-espresso">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-taupe">
            Sneha&apos;s Craft House — Inventory, Orders & Helpdesk
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error ? (
            <div role="alert" className="rounded-btn border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-espresso">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="admin@snehascrafthouse.in"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="admin-password" className="block text-xs font-medium text-espresso">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-terracotta hover:text-terracotta-dark hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="admin-password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Lock className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-taupe hover:text-espresso hover:underline">
            ← Back to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
