# Task List: Sneha's Craft House

Master plan: [`tasks/plan.md`](plan.md)

## Phase 1: Foundation & Design System

- [ ] **Task 1: Scaffold Next.js project & security baseline**
  - **Description:** Initialize Next.js (App Router, TypeScript, Tailwind CSS), ESLint, security headers in `next.config`, `.env.example`, and `.gitignore` rules.
  - **Acceptance criteria:**
    - App builds and runs cleanly with TypeScript strict mode enabled.
    - Security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`) are returned on responses.
    - `.env.example` documents all required env vars with zero real secrets.
  - **Verification:** `npm run build` succeeds; header check via `curl -I` / browser DevTools.
  - **Dependencies:** None
  - **Estimated scope:** Medium (3–5 files)

- [ ] **Task 2: Configure database schema with Prisma**
  - **Description:** Define PostgreSQL schema covering `User`, `Category`, `Product`, `ProductImage`, `ProductVariant`, `Order`, `OrderItem`, `PaymentEvent`, `InventoryLog`, `SupportTicket`, `TicketMessage`, `StoreSetting`, and `AuditLog`, plus a minimal seed script.
  - **Acceptance criteria:**
    - Schema migrates cleanly to PostgreSQL with indexes on slugs, SKUs, order numbers, and ticket statuses.
    - Seed script creates initial categories, sample placeholder products, default `StoreSetting` rows, and one admin account from env vars.
  - **Verification:** `npx prisma validate`, migration succeeds, seed runs idempotently.
  - **Dependencies:** Task 1
  - **Estimated scope:** Medium (3–4 files)

- [ ] **Task 3: Build design system tokens, typography & brand shell**
  - **Description:** Implement the warm artisanal color palette, Google Fonts pairing (editorial serif + clean sans), global `Header`, `Footer`, mobile navigation, and logo placement for Sneha's Craft House.
  - **Acceptance criteria:**
    - All tokens defined in CSS/Tailwind (no violet/lavender, high WCAG AA contrast).
    - Header and Footer render cleanly across `1440px`, `768px`, `390px`, and `320px` with ≥44px touch targets.
    - Reduced-motion preference disables non-essential transitions.
  - **Verification:** `npm run build` succeeds; visual responsive check across desktop and mobile viewports.
  - **Dependencies:** Task 1
  - **Estimated scope:** Medium (4–5 files)

### Checkpoint: Foundation
- [ ] App builds without errors
- [ ] Database schema validated & seeded
- [ ] Brand shell & responsive layout verified

---

## Phase 2: Admin Core — Auth, Products & Inventory

- [ ] **Task 4: Implement Admin authentication & RBAC guard**
  - **Description:** Set up secure Auth.js credentials login for `/admin` with bcrypt/argon2 password hashing, `httpOnly`/`secure`/`sameSite=lax` cookies, login rate limiting, and per-route `ADMIN` authorization checks.
  - **Acceptance criteria:**
    - Unauthenticated requests to `/admin/**` and `/api/admin/**` are rejected (`401`/`302`).
    - Login enforces rate limiting (10 attempts / 15 min).
    - Zero sensitive fields (`passwordHash`) ever returned to clients.
  - **Verification:** Automated test for unauthorized access, valid login, logout, and rate-limit response.
  - **Dependencies:** Task 2
  - **Estimated scope:** Medium (4–5 files)

- [ ] **Task 5: Admin Categories, Products & Variant CRUD**
  - **Description:** Build `/admin/products` to create, edit, archive, and feature products with categories, flower types, occasion tags, SEO metadata, and multi-variant SKUs/prices.
  - **Acceptance criteria:**
    - Full CRUD validated with shared Zod schemas.
    - Duplicate slugs/SKUs return clear field-level errors.
    - Changes log to `AuditLog`.
  - **Verification:** Create/edit/archive product flow tested end-to-end; `npm run build` passes.
  - **Dependencies:** Task 4
  - **Estimated scope:** Medium (4–5 files)

- [ ] **Task 6: Validated image upload pipeline**
  - **Description:** Add secure admin image upload supporting Cloudinary/Supabase Storage with MIME allowlist (`jpeg`, `png`, `webp`), 5 MB size cap, magic-byte validation, ordering, and alt text.
  - **Acceptance criteria:**
    - Non-image/oversized files are rejected server-side with `422`.
    - Uploaded images display with responsive `next/image` optimization and primary-image selection.
  - **Verification:** Upload valid image and confirm rejection of spoofed `.png` text file.
  - **Dependencies:** Task 5
  - **Estimated scope:** Small–Medium (2–4 files)

- [ ] **Task 7: Admin Inventory Management & low-stock alerts**
  - **Description:** Build `/admin/inventory` with inline stock adjustments, mandatory adjustment reasons, low-stock highlighting, and immutable `InventoryLog` history.
  - **Acceptance criteria:**
    - Every stock change updates `ProductVariant.stockQty` and writes an `InventoryLog` row in one transaction.
    - Low-stock filter surfaces variants at or below `lowStockThreshold`.
  - **Verification:** Adjust stock and confirm ledger row matches delta; build passes.
  - **Dependencies:** Task 5
  - **Estimated scope:** Small–Medium (3–4 files)

### Checkpoint: Admin Inventory Core
- [ ] Admin auth & RBAC verified
- [ ] Products, images, variants, and stock adjustments persist reliably

---

## Phase 3: Storefront & Shopping Experience

- [ ] **Task 8: Home page with artisanal editorial sections**
  - **Description:** Build `/` featuring Hero, Featured Bouquets, Shop by Category/Occasion, Craft Story / Process section, Custom Order CTA, Unboxing/Packaging highlights, and FAQ accordion.
  - **Acceptance criteria:**
    - One clear main CTA above the fold on desktop and mobile.
    - Real image slots wired cleanly so final product photos drop in effortlessly.
    - Quiet hover micro-interactions and smooth hero entrance.
  - **Verification:** Lighthouse/layout check across `1440px`, `1024px`, `768px`, and `390px`.
  - **Dependencies:** Task 3, Task 5
  - **Estimated scope:** Medium (4–5 files)

- [ ] **Task 9: Shop catalog with search, filters & sorting**
  - **Description:** Build `/shop` with URL-synced search, category, flower type, occasion, price range, in-stock toggle, and sorting.
  - **Acceptance criteria:**
    - Filters compose cleanly and are shareable via URL query params.
    - Sold-out items display clearly and prevent adding to cart.
  - **Verification:** Filter/sort combinations return accurate DB results; empty state is helpful.
  - **Dependencies:** Task 5, Task 8
  - **Estimated scope:** Medium (3–5 files)

- [ ] **Task 10: Product Detail Page (PDP) & Cart Drawer**
  - **Description:** Build `/products/[slug]` (gallery, variant picker, stock badge, gift note, pincode format checker with PAN India COD notice, Add to Cart) and slide-over Cart Drawer.
  - **Acceptance criteria:**
    - Switching variants updates price, SKU, and live stock availability.
    - Cart prevents exceeding available variant stock and persists cleanly across reloads.
  - **Verification:** Add/update/remove cart items, verify variant switching & stock cap.
  - **Dependencies:** Task 9
  - **Estimated scope:** Medium (4–5 files)

### Checkpoint: Browse-to-Cart Flow
- [ ] Home → Catalog → Product → Cart flow works smoothly on desktop & mobile

---

## Phase 4: COD Checkout, Order Tracking & Admin Orders

- [ ] **Task 11: Server-verified COD Checkout & atomic stock lock**
  - **Description:** Build `/checkout` with PAN India address + 6-digit pincode validation, gift note, server-side price/shipping/COD fee recalculation, atomic stock decrement inside Prisma `$transaction`, idempotency key, rate limiting, and Order Success page with WhatsApp confirm button.
  - **Acceptance criteria:**
    - Client-tampered prices are completely ignored; server computes authoritative totals from DB.
    - Concurrent orders cannot oversell the last unit of a variant.
    - Duplicate form submission with same idempotency key does not create duplicate orders.
  - **Verification:** Unit/integration tests for price tampering, oversell protection, and idempotency.
  - **Dependencies:** Task 10
  - **Estimated scope:** Medium (4–5 files)

- [ ] **Task 12: Customer Order Tracking page**
  - **Description:** Build `/track-order` requiring both `orderNumber` and `customerPhone` to view status timeline, items, and courier tracking link.
  - **Acceptance criteria:**
    - Wrong phone/order pair returns a generic error (no PII leaked).
    - Rate limited against enumeration attacks.
  - **Verification:** Test valid lookup, mismatched phone, and nonexistent order ID.
  - **Dependencies:** Task 11
  - **Estimated scope:** Small (2–3 files)

- [ ] **Task 13: Admin Order Management & packing slip**
  - **Description:** Build `/admin/orders` with filters (status, payment mode, search), detail drawer, status transitions (`NEW → COD_CONFIRMED → PACKING → SHIPPED → DELIVERED` or `CANCELLED / RTO` with automatic stock restore), courier tracking entry, and printable packing slip.
  - **Acceptance criteria:**
    - Cancelling or marking RTO restores variant stock once and logs `CANCEL_RESTORE`/`RTO_RESTORE`.
    - Tracking details immediately reflect on `/track-order`.
  - **Verification:** Walk an order through the full lifecycle including cancellation stock restoration.
  - **Dependencies:** Task 11, Task 12
  - **Estimated scope:** Medium (4–5 files)

### Checkpoint: End-to-End COD Order Lifecycle
- [ ] Customer places COD order → Admin confirms & ships with tracking → Customer tracks order

---

## Phase 5: Helpdesk / Queries & Store Settings

- [ ] **Task 14: Public Helpdesk / Custom Order Query form**
  - **Description:** Build `/support` supporting general queries, custom bouquet requests, bulk/event inquiries, and order issues; validates with Zod, rate-limits submissions, and returns a Ticket Number.
  - **Acceptance criteria:**
    - Form validates inline under each field and rejects spam/oversized payloads.
    - Ticket saved with `OPEN` status and optional order reference.
  - **Verification:** Submit valid & invalid forms; confirm ticket appears in DB.
  - **Dependencies:** Task 3
  - **Estimated scope:** Small (2–3 files)

- [ ] **Task 15: Admin Helpdesk Inbox & Settings panel**
  - **Description:** Build `/admin/queries` (status/priority management, replies, internal notes, email reply hook) and `/admin/settings` (social links, WhatsApp number, announcement bar, shipping/COD fees & thresholds).
  - **Acceptance criteria:**
    - Social links & COD/shipping rules saved in `/admin/settings` dynamically reflect on storefront and checkout.
    - Internal notes are strictly marked and never exposed publicly.
  - **Verification:** Update social link & COD fee in admin; verify storefront/checkout reflect changes.
  - **Dependencies:** Task 4, Task 14
  - **Estimated scope:** Medium (4–5 files)

---

## Phase 6: Future Payment Readiness, Hardening & Launch

- [ ] **Task 16: Scaffold Razorpay PaymentProvider adapter**
  - **Description:** Create clean `PaymentProvider` interface (`cod` active; `razorpay` adapter stubbed with server order creation, HMAC-SHA256 webhook verification handler, and `PaymentEvent` idempotency guard) gated behind `RAZORPAY_ENABLED=false`.
  - **Acceptance criteria:**
    - COD continues to work unaffected when Razorpay is disabled.
    - Webhook route verifies HMAC signature and rejects invalid signatures with `400`.
  - **Verification:** Automated test with signed/unsigned mock webhook payloads.
  - **Dependencies:** Task 11
  - **Estimated scope:** Small–Medium (3 files)

- [ ] **Task 17: Policy pages, SEO metadata, security audit & QA**
  - **Description:** Add Shipping/COD/Returns/Privacy/Terms pages, dynamic sitemap & OpenGraph tags, run `npm audit`, accessibility keyboard/contrast check, and full responsive QA (`1440px` to `320px`).
  - **Acceptance criteria:**
    - Zero unmitigated reachable critical/high audit issues.
    - No console errors, no broken links, no horizontal overflow on mobile.
    - All acceptance criteria verified and ready for production deploy.
  - **Verification:** `npm run build`, `npm audit`, manual end-to-end walkthrough of storefront + admin.
  - **Dependencies:** Tasks 13, 15, 16
  - **Estimated scope:** Medium (4–5 files)

### Checkpoint: Launch Ready
- [ ] All tasks complete & verified
- [ ] Final product photos, social media links, and business policies plugged in
- [ ] Ready to deploy to Vercel + production PostgreSQL
