"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please enter a valid email address.");
        return;
      }
      setSubmittedMsg(
        data.message ||
          "If an account exists for that email, we've sent a password reset link."
      );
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
            Reset your password
          </h1>
          <p className="mt-1 text-xs text-taupe">
            Enter your account email and we&apos;ll send you a reset link valid for 30 minutes.
          </p>
        </div>

        {submittedMsg ? (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-sm leading-relaxed text-espresso">{submittedMsg}</p>
            <div className="flex flex-col gap-2">
              <Link href="/login" className="btn-primary w-full">
                Back to Login
              </Link>
              <Link
                href="/support?topic=GENERAL"
                className="text-xs text-taupe hover:text-espresso hover:underline"
              >
                Need help? Contact Helpdesk
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error ? (
              <div
                role="alert"
                className="rounded-btn border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
              >
                {error}
              </div>
            ) : null}

            <div>
              <label htmlFor="fp-email" className="mb-1 block text-xs font-medium text-espresso">
                Email address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              <Mail className="h-4 w-4" />
              {loading ? "Sending reset link..." : "Send Reset Link"}
            </button>

            <div className="pt-2 text-center">
              <Link href="/login" className="text-xs text-taupe hover:text-espresso hover:underline">
                ← Back to Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
