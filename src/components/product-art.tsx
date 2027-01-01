import React from "react";
import { cn } from "@/lib/utils";

interface ProductVisualProps {
  url?: string | null;
  alt: string;
  className?: string;
}

/**
 * Renders an uploaded product photograph when a real URL is present,
 * or a cohesive flat artisanal botanical illustration when a product
 * uses a `placeholder:*` token (until the owner uploads photos via Admin).
 */
export function ProductVisual({ url, alt, className }: ProductVisualProps) {
  if (url && !url.startsWith("placeholder:")) {
    return (
      <img
        src={url}
        alt={alt}
        className={cn("h-full w-full object-cover object-[50%_55%]", className)}
        loading="lazy"
      />
    );
  }

  const kind = (url || "placeholder:bouquet").replace("placeholder:", "");

  const bgMap: Record<string, string> = {
    bouquet: "bg-[#F3E6DD]",
    "bouquet-sun": "bg-[#F5ECD8]",
    pot: "bg-[#E8ECE4]",
    stem: "bg-[#F0E5DF]",
    lamp: "bg-[#EDE6DB]",
    decor: "bg-[#E9E4DC]",
    keychain: "bg-[#F2EAE0]",
    kitchen: "bg-[#F2EAE0]",
  };

  const bg = bgMap[kind] ?? "bg-cream";

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden select-none",
        bg,
        className
      )}
    >
      {kind === "bouquet-sun" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <path d="M120 198 L95 142 L145 142 Z" fill="#D9C7B2" stroke="#2C2420" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M92 142 Q120 156 148 142" stroke="#B86B4B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M120 142 V88" stroke="#6E8068" strokeWidth="4" strokeLinecap="round" />
          <path d="M104 142 L86 105" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M136 142 L154 108" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          {/* Sunflower petals */}
          <circle cx="120" cy="80" r="24" fill="#D49B4B" stroke="#2C2420" strokeWidth="2" />
          <circle cx="120" cy="80" r="11" fill="#5A3E2B" />
          {/* Side daisies */}
          <circle cx="84" cy="102" r="15" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="84" cy="102" r="6" fill="#D49B4B" />
          <circle cx="156" cy="104" r="14" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="156" cy="104" r="5.5" fill="#D49B4B" />
          <path d="M108 164 C115 170 125 170 132 164" stroke="#B86B4B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ) : kind === "pot" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <path d="M84 148 H156 L146 196 H94 Z" fill="#C47D64" stroke="#2C2420" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="78" y="138" width="84" height="14" rx="4" fill="#B86B4B" stroke="#2C2420" strokeWidth="2.5" />
          <path d="M120 138 V88" stroke="#6E8068" strokeWidth="4" strokeLinecap="round" />
          <path d="M106 138 C104 120 96 106 94 98" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M134 138 C136 120 144 108 148 100" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M120 124 C104 122 94 112 96 106 C106 106 116 114 120 124 Z" fill="#6E8068" />
          <path d="M120 118 C136 116 146 106 144 100 C134 100 124 108 120 118 Z" fill="#6E8068" />
          <circle cx="120" cy="80" r="16" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="120" cy="80" r="7" fill="#D49B4B" />
          <circle cx="94" cy="94" r="12" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="94" cy="94" r="5" fill="#D49B4B" />
          <circle cx="148" cy="96" r="12" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="148" cy="96" r="5" fill="#D49B4B" />
        </svg>
      ) : kind === "lamp" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <rect x="76" y="176" width="88" height="18" rx="6" fill="#8C6D53" stroke="#2C2420" strokeWidth="2.5" />
          <path d="M84 176 V110 C84 78 156 78 156 110 V176" fill="#FFF7E8" fillOpacity="0.85" stroke="#2C2420" strokeWidth="2.5" />
          <circle cx="120" cy="126" r="28" fill="#F6D8AE" fillOpacity="0.6" />
          <path d="M120 174 V120" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M108 174 C106 146 102 134 104 128" stroke="#6E8068" strokeWidth="3" strokeLinecap="round" />
          <path d="M132 174 C134 146 138 134 136 128" stroke="#6E8068" strokeWidth="3" strokeLinecap="round" />
          <path d="M106 118 C106 98 134 98 134 118 C134 130 106 130 106 118 Z" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
          <path d="M96 134 C96 120 112 120 112 134 C112 142 96 142 96 134 Z" fill="#C47D64" stroke="#2C2420" strokeWidth="1.8" />
          <path d="M128 134 C128 120 144 120 144 134 C144 142 128 142 128 134 Z" fill="#C47D64" stroke="#2C2420" strokeWidth="1.8" />
        </svg>
      ) : kind === "stem" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <path d="M122 198 C122 160 118 128 120 96" stroke="#6E8068" strokeWidth="5" strokeLinecap="round" />
          <path d="M119 148 C96 142 84 126 88 118 C104 120 116 134 119 148 Z" fill="#6E8068" stroke="#2C2420" strokeWidth="2" strokeLinejoin="round" />
          <path d="M121 136 C144 130 156 114 152 106 C136 108 124 122 121 136 Z" fill="#6E8068" stroke="#2C2420" strokeWidth="2" strokeLinejoin="round" />
          <path d="M98 74 C98 54 142 54 142 74 C142 96 120 104 120 104 C120 104 98 96 98 74 Z" fill="#B86B4B" stroke="#2C2420" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M108 72 C108 62 132 62 132 72 C132 84 120 90 120 90 C120 90 108 84 108 72 Z" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
        </svg>
      ) : kind === "decor" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <circle cx="120" cy="120" r="62" stroke="#6E8068" strokeWidth="8" />
          <circle cx="120" cy="120" r="54" stroke="#2C2420" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="76" cy="80" r="14" fill="#B86B4B" stroke="#2C2420" strokeWidth="2" />
          <circle cx="164" cy="80" r="13" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
          <circle cx="120" cy="58" r="12" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2" />
          <circle cx="120" cy="58" r="4.5" fill="#D49B4B" />
          <circle cx="76" cy="160" r="12" fill="#D49B4B" stroke="#2C2420" strokeWidth="2" />
          <circle cx="164" cy="160" r="14" fill="#B86B4B" stroke="#2C2420" strokeWidth="2" />
          <circle cx="120" cy="182" r="11" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
        </svg>
      ) : kind === "keychain" || kind === "kitchen" ? (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <circle cx="80" cy="120" r="26" fill="#FAF6F0" stroke="#2C2420" strokeWidth="2.2" />
          <circle cx="80" cy="120" r="10" fill="#D49B4B" />
          <circle cx="156" cy="96" r="24" fill="#D9A894" stroke="#2C2420" strokeWidth="2.2" />
          <circle cx="156" cy="96" r="9" fill="#FAF6F0" />
          <circle cx="144" cy="158" r="22" fill="#B86B4B" stroke="#2C2420" strokeWidth="2.2" />
          <circle cx="144" cy="158" r="8" fill="#F5ECD8" />
        </svg>
      ) : (
        <svg viewBox="0 0 240 240" className="h-3/4 w-3/4" fill="none">
          <path d="M120 202 L88 134 L152 134 Z" fill="#EFE4D6" stroke="#2C2420" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 134 Q120 150 156 134" stroke="#B86B4B" strokeWidth="4" strokeLinecap="round" />
          <path d="M120 134 V78" stroke="#6E8068" strokeWidth="4" strokeLinecap="round" />
          <path d="M104 134 L88 94" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M136 134 L152 94" stroke="#6E8068" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tulips */}
          <path d="M106 72 C106 50 134 50 134 72 C134 86 106 86 106 72 Z" fill="#B86B4B" stroke="#2C2420" strokeWidth="2.2" />
          <path d="M76 92 C76 74 100 74 100 92 C100 104 76 104 76 92 Z" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
          <path d="M140 92 C140 74 164 74 164 92 C164 104 140 104 140 92 Z" fill="#D9A894" stroke="#2C2420" strokeWidth="2" />
          <path d="M108 164 C115 170 125 170 132 164" stroke="#B86B4B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
