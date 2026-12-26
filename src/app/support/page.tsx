import React from "react";
import { StoreShell } from "@/components/store-shell";
import { SupportFormClient } from "@/components/support-form-client";

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const params = await searchParams;
  return (
    <StoreShell>
      <section className="container-page max-w-2xl py-12 sm:py-16">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-medium text-espresso sm:text-4xl">
            Helpdesk & Custom Orders
          </h1>
          <p className="mt-2 text-sm text-taupe sm:text-base">
            Ask about an order, request a custom pipe cleaner bouquet, or inquire
            about bulk event return gifts.
          </p>
        </div>
        <SupportFormClient initialTopic={params.topic} />
      </section>
    </StoreShell>
  );
}
