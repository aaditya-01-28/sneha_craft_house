import React from "react";
import { MessageCircle } from "lucide-react";
import { StoreShell } from "@/components/store-shell";
import { SupportFormClient } from "@/components/support-form-client";
import { getStoreSettings } from "@/lib/settings";
import { buildWhatsAppUrl, formatWhatsAppDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const [params, settings] = await Promise.all([searchParams, getStoreSettings()]);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.businessName}! I have a question / custom order request.`
  );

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

        {waUrl ? (
          <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-card border border-[#1F6E43]/25 bg-[#EBF5EF] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1F6E43] text-white">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-espresso">
                  Quick reply on WhatsApp
                </p>
                <p className="text-xs text-taupe">
                  Order or ask any query directly at{" "}
                  <strong className="text-espresso">
                    {formatWhatsAppDisplay(settings.whatsappNumber)}
                  </strong>
                </p>
              </div>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-btn bg-[#1F6E43] px-5 text-sm font-medium text-white transition hover:bg-[#175533]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        ) : null}

        <SupportFormClient initialTopic={params.topic} />
      </section>
    </StoreShell>
  );
}
