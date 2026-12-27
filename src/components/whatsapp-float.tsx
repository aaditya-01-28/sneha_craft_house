import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, formatWhatsAppDisplay } from "@/lib/utils";

interface WhatsAppFloatProps {
  whatsappNumber: string;
  businessName: string;
}

export function WhatsAppFloat({ whatsappNumber, businessName }: WhatsAppFloatProps) {
  const href = buildWhatsAppUrl(
    whatsappNumber,
    `Hi ${businessName}! I have a query about your handcrafted flowers & bouquets.`
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp (${formatWhatsAppDisplay(whatsappNumber)})`}
      className="fixed bottom-5 right-5 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1F6E43] px-4 text-sm font-medium text-white shadow-lg transition-all duration-150 hover:bg-[#175533] hover:-translate-y-0.5 active:scale-[0.98] print:hidden"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
