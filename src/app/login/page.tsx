"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, UserPlus } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { PasswordInput } from "@/components/password-input";

export default function CustomerLoginPage() {
  const router = useRouter();
  const { refreshAccountAndMergeCart } = useCart();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, phone, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details.");
        return;
      }

      await refreshAccountAndMergeCart();
      router.push("/account");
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
          <Link href="/">
            <img
              src="/brand/logo-mark.png"
              alt="Sneha's Craft House"
              className="h-20 w-20 rounded-full border border-linen bg-ivory object-contain p-1"
            />
          </Link>
          <h1 className="mt-4 font-serif text-2xl font-medium text-espresso">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-xs text-taupe">
            View your placed orders, track deliveries & keep your bag synced.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-btn bg-cream p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`min-h-[40px] rounded-[6px] transition ${
              mode === "login"
                ? "bg-white text-espresso shadow-sm"
                : "text-taupe hover:text-espresso"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`min-h-[40px] rounded-[6px] transition ${
              mode === "register"
                ? "bg-white text-espresso shadow-sm"
                : "text-taupe hover:text-espresso"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error ? (
            <div role="alert" className="rounded-btn border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </div>
          ) : null}

          {mode === "register" ? (
            <>
              <div>
                <label htmlFor="c-name" className="mb-1 block text-xs font-medium text-espresso">
                  Full name
                </label>
                <input
                  id="c-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Priya Verma"
                />
              </div>
              <div>
                <label htmlFor="c-phone" className="mb-1 block text-xs font-medium text-espresso">
                  Mobile number (10 digits)
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                  placeholder="9876543210"
                />
              </div>
            </>
          ) : null}

          <div>
            <label htmlFor="c-email" className="mb-1 block text-xs font-medium text-espresso">
              Email address
            </label>
            <input
              id="c-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="c-password" className="block text-xs font-medium text-espresso">
                Password
              </label>
              {mode === "login" ? (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-terracotta hover:text-terracotta-dark hover:underline"
                >
                  Forgot password?
                </Link>
              ) : null}
            </div>
            <PasswordInput
              id="c-password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {mode === "login" ? <Lock className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-taupe hover:text-espresso hover:underline">
            ← Back to shop
          </Link>
        </div>
      </div>
    </div>
  );
}
