import React from "react";
import Link from "next/link";
import { StoreShell } from "@/components/store-shell";

export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <StoreShell>
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-mono text-sm text-terracotta">404</p>
        <h1 className="mt-2 text-3xl font-medium text-espresso sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 max-w-md text-sm text-taupe">
          The page or creation you&apos;re looking for may have moved or been archived.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className="btn-primary">
            Go Home
          </Link>
          <Link href="/shop" className="btn-secondary">
            Browse Shop
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
