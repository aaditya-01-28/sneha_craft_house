"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, KeyRound } from "lucide-react";
import { PasswordInput } from "@/components/password-input";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
        return;
      }
      setDoneMsg(data.message || "Password updated successfully.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="mt-6 space-y-4 text-center">
        <p className="text-sm text-danger">
          This reset link is missing or incomplete. Please request a fresh link.
        </p>
        <Link href="/forgot-password" className="btn-primary w-full">
          Request New Reset Link
        </Link>
      </div>
    );
  }

  if (doneMsg) {
    return (
      <div className="mt-6 space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="text-sm leading-relaxed text-espresso">{doneMsg}</p>
        <Link href="/login" className="btn-primary w-full">
          Sign In Now
        </Link>
      </div>
    );
  }

  return (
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
        <label htmlFor="rp-new" className="mb-1 block text-xs font-medium text-espresso">
          New password
        </label>
        <PasswordInput
          id="rp-new"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
        />
      </div>

      <div>
        <label htmlFor="rp-confirm" className="mb-1 block text-xs font-medium text-espresso">
          Confirm new password
        </label>
        <PasswordInput
          id="rp-confirm"
          required
          minLength={6}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        <KeyRound className="h-4 w-4" />
        {loading ? "Updating password..." : "Update Password"}
      </button>

      <div className="pt-2 text-center">
        <Link href="/login" className="text-xs text-taupe hover:text-espresso hover:underline">
          ← Back to Login
        </Link>
      </div>
    </form>
  );
}

export default function ResetPasswordPage() {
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
            Choose a new password
          </h1>
          <p className="mt-1 text-xs text-taupe">
            Use at least 6 characters — toggle the eye icon to verify your typing.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="mt-6 text-center text-sm text-taupe">Loading reset form...</p>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
