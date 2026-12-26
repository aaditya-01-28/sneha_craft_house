# Implementation Plan: Sneha's Craft House

**Business:** Sneha's Craft House — Handcrafted Pipe Cleaner (Chenille Stem) Flowers & Botanical Art  
**Market:** PAN India D2C (COD at launch; future Razorpay prepaid gateway)  
**Kind (`design-taste-frontend`):** `product` (`site-kind: other`)

---

## 1. Overview

Sneha's Craft House needs a smooth, warm, artisanal e-commerce website and an integrated Admin Panel for selling handcrafted pipe cleaner flowers, everlasting bouquets, floral pots, charms, and custom botanical art across India. At launch, customers will browse, customize (gift notes, wrap/color variants), check pincode delivery info, place **Cash on Delivery (COD)** orders, track orders, and submit custom/helpdesk queries. The architecture is built from day one so an online prepaid payment gateway (**Razorpay**: UPI, cards, netbanking, wallets) and automated courier fulfillment (**Shiprocket**) can be enabled later without rewriting checkout or order models.

---

## 2. Reference Websites & UI/UX Direction

| Reference Brand | What Works Well | Adaptation for Sneha's Craft House |
|---|---|---|
| **Blooms by Zeba** (`bloomsbyzeba.in`) | Indian pipe cleaner & handmade flower bouquets; clear flower-type filtering & zero-maintenance value prop. | Filter catalog by flower type (Tulip, Rose, Sunflower, Daisy, Lily), occasion, and color family. |
| **Gul Jaipur** (`guljaipur.com`) | Soft pastel storytelling around everlasting keepsakes ("memories that don't fade"). | Warm editorial copy focusing on everlasting gifts for birthdays, anniversaries, graduations, and decor. |
| **Pastiche by AK** (`pasticheak.in`) | Minimalist boutique layout treating handmade botanicals as art with generous whitespace. | Clean, uncluttered product grids with large imagery, crisp typography, and calm breathing room. |
| **Jia's Creatives** (`jiascreatives.co.in`) & **Tiny Wishes** (`tinywishes.in`) | Gift-ready wrapping, pearl/fairy-light add-ons, and strong unboxing appeal. | Variant selectors for wrap color / add-ons plus a custom greeting card note field on every bouquet. |

### Visual Design System (Guided by `design-taste-frontend`)
- **Brand Aesthetic:** Crafted Modernism / Warm Artisanal Studio — elevates pipe cleaner flowers from "school craft" into refined, everlasting home decor & keepsake gifts.
- **Color Palette (flat grounds, zero violet/lavender, no AI gradients):**
  - Background (Ivory): `#FAF6F0`
  - Surface / Cards (Warm Cream): `#F3EDE4`
  - Primary Accent (Terracotta): `#B86B4B`
  - Secondary Accent (Sage Green): `#6E8068`
  - Deep Ink (Espresso): `#2C2420`
  - Muted Text (Warm Taupe): `#6B5F58`
  - Borders: `#E4DBD0`
- **Typography:** Editorial serif display headings (e.g., *Fraunces* or *Cormorant Garamond*) paired with a clean readable sans-serif body (e.g., *DM Sans* or *Inter*).
- **Layout & Motion:**
  - Equal left/right edges inside a consistent max-width container.
  - Real photography leads every section (no generic blobs or glossy 3D effects).
  - Subtle, fast micro-interactions: hero entrance on load, card hover lift (`2px`), photo hover zoom (`1.02–1.03`), button hover/press feedback, and smooth slide-over cart drawer — honoring `prefers-reduced-motion`.
  - Mobile-first responsiveness checked across `1440px`, `1024px`, `768px`, `390px`, and `320px` (minimum `44px` tap targets).

---

## 3. Recommended Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Framework** | **Next.js (App Router) + TypeScript** | Best-in-class SEO (SSR/ISR for product pages), fast mobile load on Indian networks, unified storefront + admin + API routes in one repo. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui (Radix) + Lucide Icons** | Rapid, consistent design tokens for storefront and accessible, clean tables/dialogs/forms for the Admin Panel. |
| **Motion** | **Framer Motion** | Lightweight, smooth transitions for cart drawer, modals, and micro-interactions with reduced-motion support. |
| **Database & ORM** | **PostgreSQL (Supabase or Neon) + Prisma ORM** | ACID transactions prevent overselling during concurrent checkouts; relational modeling cleanly links products, variants, orders, payments, and tickets. |
| **Authentication** | **Auth.js (NextAuth v5)** (or Supabase Auth) | Secure server-side sessions via `httpOnly`, `secure`, `sameSite=lax` cookies, bcrypt/argon2 password hashing, strict `ADMIN` role enforcement. |
| **Media Storage** | **Cloudinary** (or Supabase Storage) | Automatic WebP/AVIF compression, responsive resizing, fast CDN delivery for high-res fuzzy chenille texture photos. |
| **Validation** | **Zod + React Hook Form** | Single source of truth for schema validation across frontend forms and backend API routes/actions. |
| **Email / Alerts** | **Resend** (+ `wa.me` deep link for launch) | Reliable transactional emails for order confirmations & helpdesk replies; easy WhatsApp handoff for COD verification at zero cost initially. |
| **Rate Limiting** | **Upstash Redis** (or DB-backed fallback) | Protects login, COD checkout (spam/bot orders), and helpdesk form across serverless instances. |
| **Payments (Future)** | **PaymentProvider abstraction (`cod` active; `razorpay` ready)** | Drop-in activation of Razorpay UPI/Cards/NetBanking later via env vars + webhook route without schema refactoring. |
| **Shipping (Future)** | **Manual tracking MVP → Shiprocket API** | Start with manual pincode/zone rules & courier tracking links; upgrade to automated serviceability & AWB generation later. |
| **Hosting** | **Vercel + Supabase/Neon** | Generous free tiers to launch low-cost, automatic HTTPS, global CDN, preview deployments per change. |

---

## 4. High-Level Architecture

```text
[ Customer Storefront (Next.js SSR/ISR) ]     [ Admin Panel (/admin, RBAC Protected) ]
        │                                                │
        ▼                                                ▼
[ Next.js Route Handlers & Server Actions (Zod Validation + Rate Limiting) ]
        │
        ├──► [ Prisma ORM ] ──► [ PostgreSQL (Products, Variants, Orders, Tickets, Settings) ]
        ├──► [ Cloudinary / Supabase Storage (Validated Image Uploads) ]
        ├──► [ Payment Service: COD (Active) | Razorpay Adapter (Future + HMAC Webhook) ]
        ├──► [ Shipping Service: Manual Rules & Tracking (Active) | Shiprocket (Future) ]
        └──► [ Resend Email Notifications ]
```

---

## 5. Planned Data Model (Core Tables)

1. **`User`** — `id`, `name`, `email`, `phone`, `passwordHash`, `role` (`ADMIN` | `CUSTOMER`), `createdAt`.
2. **`Category`** — `id`, `name`, `slug`, `description`, `imageUrl`, `sortOrder`, `isActive`.
3. **`Product`** — `id`, `title`, `slug`, `description`, `flowerType`, `occasionTags[]`, `basePricePaise`, `compareAtPricePaise`, `isFeatured`, `isActive`, `categoryId`, `lowStockThreshold`, `metaTitle`, `metaDescription`, `createdAt`.
4. **`ProductImage`** — `id`, `productId`, `url`, `altText`, `sortOrder`, `isPrimary`.
5. **`ProductVariant`** — `id`, `productId`, `sku`, `label` (e.g., "Blush Pink / 5 Stems"), `colorName`, `colorHex`, `wrapStyle`, `pricePaise`, `stockQty`, `isActive`.
6. **`Order`** — `id`, `orderNumber` (e.g., `SCH-2026-0001`), `customerName`, `customerPhone`, `customerEmail`, `shippingAddress`, `city`, `state`, `pincode`, `giftNote`, `paymentMethod` (`COD` | `RAZORPAY`), `paymentStatus` (`PENDING` | `COD_PENDING` | `PAID` | `FAILED` | `REFUNDED`), `orderStatus` (`NEW` | `COD_CONFIRMED` | `PACKING` | `SHIPPED` | `DELIVERED` | `CANCELLED` | `RTO`), `subtotalPaise`, `shippingFeePaise`, `codFeePaise`, `discountPaise`, `totalPaise`, `courierName`, `trackingNumber`, `trackingUrl`, `idempotencyKey`, `createdAt`.
7. **`OrderItem`** — `id`, `orderId`, `productId`, `variantId`, `titleSnapshot`, `variantSnapshot`, `unitPricePaise`, `quantity`, `lineTotalPaise`.
8. **`PaymentEvent`** *(future-ready)* — `id`, `orderId`, `provider`, `externalOrderId`, `externalPaymentId`, `eventType`, `signatureVerified`, `payloadHash`, `createdAt`.
9. **`InventoryLog`** — `id`, `variantId`, `delta`, `reason` (`SALE` | `RESTOCK` | `ADJUSTMENT` | `CANCEL_RESTORE` | `RTO_RESTORE`), `note`, `adminUserId`, `createdAt`.
10. **`SupportTicket`** (Helpdesk / Queries) — `id`, `ticketNumber`, `name`, `email`, `phone`, `topic` (`ORDER_HELP` | `CUSTOM_BOUQUET` | `BULK_EVENT` | `DAMAGED_ITEM` | `GENERAL`), `orderNumber` (optional), `subject`, `message`, `status` (`OPEN` | `IN_PROGRESS` | `RESOLVED` | `CLOSED`), `priority` (`LOW` | `NORMAL` | `HIGH`), `createdAt`.
11. **`TicketMessage`** — `id`, `ticketId`, `senderType` (`CUSTOMER` | `ADMIN`), `body`, `isInternalNote`, `createdAt`.
12. **`StoreSetting`** — key/value config for social links, WhatsApp number, announcement banner, COD enabled/min/max/fee, flat shipping fee, free-shipping threshold, and `razorpayEnabled` flag.
13. **`AuditLog`** — tracks sensitive admin actions (price changes, stock overrides, order status changes, settings updates).

---

## 6. Sitemap & Features

### Public Storefront
- **`/` Home:** Hero with clear value prop & primary CTA, Featured Bouquets, Shop by Category/Occasion, "How It's Crafted" story band, Custom Order & Bulk Gifting banner, Packaging/Unboxing highlights, Customer Stories / Instagram grid placeholder, Concise FAQ, Footer with social links & policies.
- **`/shop` Catalog:** Search, filters (category, flower type, occasion, color, price range, in-stock), sorting (newest, price low/high, popular).
- **`/products/[slug]` Product Detail:** Multi-image gallery with zoom, variant picker (color/stem count/wrap), real-time stock indicator, custom gift message input, pincode delivery checker (PAN India estimate + COD badge), care instructions ("Everlasting — bendable chenille stems"), Add to Cart & Buy Now.
- **`/cart` & Slide-Over Drawer:** Quantity updates, remove items, free-shipping progress bar, subtotal breakdown.
- **`/checkout`:** Clean single-page checkout — Contact & PAN India Address, 6-digit Pincode validation, Gift Note, Payment selection (`Cash on Delivery` active; `Online Payment (UPI / Cards)` gracefully shown as "Coming Soon" or hidden until enabled), server-verified totals, Order Success page with Order ID + optional WhatsApp confirmation button.
- **`/track-order`:** Customer enters Order ID + registered Phone Number to view live status & courier tracking link (prevents IDOR guessing).
- **`/support` (Helpdesk / Custom Inquiry):** Submit general queries, custom bouquet requests, or bulk/wedding orders; generates a Ticket ID.
- **Policy Pages:** `/shipping-policy`, `/cod-and-returns`, `/privacy-policy`, `/terms`.

### Admin Panel (`/admin` — Strictly Authenticated)
- **Dashboard Overview:** Today's orders, pending COD confirmations, low-stock alerts, open support tickets, revenue summary, quick links.
- **Products & Inventory (`/admin/products`, `/admin/inventory`):** Create/edit/archive products, manage categories, drag-and-drop image ordering & validated uploads, manage variants/SKUs/prices, bulk & inline stock adjustment with mandatory reason logged to `InventoryLog`, low-stock filter.
- **Orders (`/admin/orders`):** Filter by status/payment mode/date, search by order number/phone, view full shipping details & gift note, workflow actions (`Confirm COD → Packing → Shipped → Delivered` or `Cancel / RTO` with automatic stock restore), enter courier & tracking URL, printable packing slip.
- **Helpdesk & Queries (`/admin/queries`):** Filter by status/topic/priority, full conversation thread, internal admin notes (never shown to customer), quick status transitions, email reply trigger.
- **Settings (`/admin/settings`):** Social links (Instagram, WhatsApp, etc.), announcement bar, COD rules (enabled, fee, max COD value), shipping fees, free-shipping threshold, future Razorpay toggle readiness.

---

## 7. Security & Hardening Checklist (OWASP-Aligned)

### Trust Boundaries & Threat Model (STRIDE)
1. **Spoofing:** Admin session hijacking → strong bcrypt/argon2 hashing, `httpOnly` + `secure` + `sameSite=lax` session cookies, login rate limit (10 attempts / 15 min).
2. **Tampering:** Client modifying cart prices, totals, or COD fee → **always recompute prices, shipping, COD fees, and totals strictly on the server** from DB records inside a Prisma `$transaction`.
3. **Overselling / Race Conditions:** Concurrent orders for the last bouquet → atomic conditional stock decrement (`WHERE stockQty >= requestedQty`) inside a DB transaction.
4. **Repudiation:** Unexplained stock or order edits → record every change in `InventoryLog` and `AuditLog`.
5. **Information Disclosure (IDOR):** Guessing order numbers to see customer addresses → `/track-order` requires **both** `orderNumber` and matching `customerPhone` with generic error messages and rate limiting.
6. **Denial of Service / COD Spam:** Bots flooding fake COD orders or helpdesk forms → rate limiting, honeypot/Turnstile-ready field, max COD order value cap, and COD confirmation workflow before dispatch.
7. **Malicious Uploads:** Admin uploads containing executable content → allowlist `image/jpeg`, `image/png`, `image/webp`, cap size (5 MB), verify magic bytes server-side, serve via CDN domain.
8. **Future Payment Webhooks (Razorpay):** Forged payment success → verify `X-Razorpay-Signature` with HMAC-SHA256 on raw request body + idempotency key constraint before marking `PAID`.
9. **XSS / Injection / Headers:** Parameterized Prisma queries, Zod validation on every boundary, zero raw `dangerouslySetInnerHTML`, strict security headers (`CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`).
10. **Supply Chain & Secrets:** `.env.example` committed with placeholders only, real `.env*` gitignored, lockfile committed, `npm audit` run before each release.
11. **Privacy & PII:** Collect only fields required for PAN India delivery and support; mask phone/email in logs; provide a clean deletion path in admin for customer requests (DPDP-aligned).

---

## 8. Implementation Phases (Summary)

Tasks are tracked in detail with acceptance criteria and verification steps in [`tasks/todo.md`](todo.md).

- **Phase 1: Foundation & Design System** (Project setup, security headers, DB schema, design tokens, logo integration)
- **Phase 2: Admin Core — Auth, Products & Inventory** (RBAC auth, categories/products CRUD, validated image upload, variant stock management)
- **Phase 3: Storefront & Shopping Experience** (Home, catalog filters, PDP with variants & gift notes, cart drawer)
- **Phase 4: COD Checkout, Order Tracking & Admin Orders** (Atomic COD checkout, WhatsApp confirm CTA, secure tracking, admin order fulfillment & packing slip)
- **Phase 5: Helpdesk / Queries & Store Settings** (Public query form, admin ticket inbox/replies, dynamic social links & shipping/COD settings)
- **Phase 6: Security Hardening, QA & Future Payment Readiness** (Razorpay adapter scaffold, rate limits, accessibility/mobile QA, audit & deploy checklist)

---

## 9. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| High RTO (Return to Origin) on COD orders | High | Phone + pincode validation, COD fee/max-order cap, WhatsApp/call confirmation step before shipping, easy future switch to partial-advance UPI via Razorpay. |
| Overselling unique handmade stock | High | Atomic DB transaction checking & decrementing variant `stockQty` at checkout. |
| Slow mobile load due to large flower photos | Medium | Cloudinary/Next Image auto-WebP, responsive `sizes`, lazy loading below the fold. |
| Scope creep before launch | Medium | Ship clean MVP with COD + manual courier tracking first; keep Razorpay & Shiprocket behind clean interfaces for Phase 2. |

---

## 10. Open Questions / Items for You to Prepare

1. **Product Photos:** 3–5 bright natural-light photos per bouquet (front, side/back, close-up of fuzzy chenille texture, size-in-hand, wrapped gift packaging). Plus 1–2 short vertical clips of twisting/wrapping if available.
2. **Social Media Links & Contact:** Instagram handle, WhatsApp Business number, support email, and any YouTube/Pinterest links.
3. **Catalog & Pricing Details:** Product list with names, categories, prices (in ₹), available colors/wrap options, current stock counts, and estimated crafting/dispatch time (e.g., "Ships in 2–4 days").
4. **Shipping & COD Rules:** Flat shipping fee (e.g., ₹79), free-shipping threshold (e.g., ₹999), COD handling fee (e.g., ₹0 or ₹49), and maximum COD order amount.
5. **Business / Invoice Details:** Dispatch city/state (for future GST/shipping origin), return/replacement policy for transit damage, and preferred domain name (e.g., `snehascrafthouse.in`).
6. **Brand Name Punctuation:** Confirm whether you prefer **"Sneha's Craft House"** (with apostrophe) or **"Snehas Craft House"**.
