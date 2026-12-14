# YCSTORES — 7-Day Verified Build Workflow (`WORKFLOW.md`)

A 1-week execution plan to build and launch **Ycstores** (`Path A`: Next.js App Router + TypeScript + Tailwind CSS + Prisma/PostgreSQL + Razorpay + Shiprocket) using the extracted Stitch UI in `./stitch/` and tokens in `./DESIGN.md`.

---

## Locked Client Spec Baseline (Source of Truth)

* **Brand:** Ycstores (`yogcalisthenics@gmail.com` | WhatsApp/Phone: `+91 8660849273`)
* **Models & Pricing:**
  * **Small Parallettes:** `₹649` — `14 × 12 × 10 cm`, handle `Ø 3.0 cm`
  * **Medium Parallettes:** `₹1,299` — `50 × 13.7 × 10.9 cm`, handle `Ø 3.8 cm`
* **Materials & Finish:** Teak wood bases, Beech wood handles, Natural wood finish
* **Load Limit:** `100 kg (tested)`
* **Stock & Dispatch:** Ready stock + Made-to-order; **15–18 days dispatch**
* **Shipping & Payments:** Shipping **extra** (calculated via delivery partner); **UPI (Online)** + **COD** (COD extra charge based on delivery partner)

---

## Day 1 — Repo Bootstrap, Design System & Database Schema

### Pre-Required Before Starting
* **Technical:** Node.js 20+, Git, PostgreSQL database provisioned (Supabase or Neon) with `DATABASE_URL` ready.
* **Client Details:** Confirmation of workshop city/state (to replace Stitch's `"Bangalore / Karnataka"` placeholder if different) and final logo file (or use `YCSTORES` wordmark from Stitch).

### Build Tasks
1. Scaffold Next.js (App Router, TypeScript, Tailwind CSS) in `e:\d2c`.
2. Port `./DESIGN.md` tokens into `tailwind.config.ts` and `app/globals.css` (`Newsreader`, `Plus Jakarta Sans`, `Material Symbols Outlined`, `#94451f` primary, `#fcf9f4` surface, `#181513` showcase, `#52604e` tertiary).
3. Set up Prisma schema (`Product`, `ProductVariant`, `Order`, `OrderItem`, `Review`) and seed the 2 SKUs (`Small` ₹649, `Medium` ₹1,299) with exact dimensions and `100 kg` rating.
4. Build shared App Shell (`Header` with slide-out `MobileDrawer` + Cart badge, `Footer`, floating WhatsApp FAB linking to `https://wa.me/918660849273`).

### Stage 1 Verification
* [ ] `npm run build` and `npx tsc --noEmit` pass with zero errors.
* [ ] `npx prisma migrate deploy` and `npx prisma db seed` succeed; DB rows match Small (`₹649`, `14×12×10cm`) and Medium (`₹1,299`, `50×13.7×10.9cm`).
* [ ] App Shell renders cleanly at `390px` (mobile) and `1280px` (desktop) with `Newsreader` + `Plus Jakarta Sans` loaded (no font fallback).

---

## Day 2 — Storefront Home & Specs/Craftsmanship Guide

### Pre-Required Before Starting
* **Assets:** Local images from `./stitch/assets/` (or client's real workshop/parallette photos if ready) placed in `public/images/`.
* **Client Details:** 2–3 sentences about your friend's father (interior designer craftsmanship story) + confirmation on whether custom sizing/engraving banner should be shown.

### Build Tasks
1. Convert `./stitch/01-storefront.html` into responsive `/` Storefront:
   * Top announcement bar (**remove** `"PAN-INDIA FREE SHIPPING"` → replace with `"HANDCRAFTED IN TEAK & BEECH • DISPATCH 15–18 DAYS • PAN-INDIA DELIVERY"`).
   * Hero section + Dark Apparatus Showcase (`Small` ₹649 & `Medium` ₹1,299 cards) + Craftsmanship & Joinery highlights + `"Talk with the Maker"` card (`8660849273`, `yogcalisthenics@gmail.com`).
2. Convert `./stitch/03-specs-craftsmanship-guide.html` into `/specs` (`Specs & Craftsmanship Guide`):
   * Interactive Small vs. Medium comparison toggle + full comparison table (`100 kg` tested, `Ø 3.0 cm` vs `Ø 3.8 cm`).
   * Joinery & Material Architecture dark section + 15–18 Day Order Workflow timeline.

### Stage 2 Verification
* [ ] Visual side-by-side comparison against `./stitch/01-storefront.jpg` and `./stitch/03-specs-craftsmanship-guide.png` at `390px` width.
* [ ] **Copy Audit:** Zero mentions of `"Free Shipping"` or `"180 kg"` anywhere on `/` or `/specs`.
* [ ] Mobile & desktop Lighthouse Accessibility check ≥ 95 (contrast, `alt` attributes, semantic landmarks).

---

## Day 3 — Product Detail Pages (Small & Medium) + Persistent Cart State

### Pre-Required Before Starting
* **Client Details:** Boxed package dimensions (L × B × H in cm) and dead weight (kg) for Small and Medium pairs (needed on Day 4 for shipping rate lookup) + confirmation of stock mode (`Ready Stock` badge vs `Made-to-Order 15–18 Days`).
* **Assets:** At least 3 angle photos per model (pair view, dowel/mortise close-up, rubber base/in-hand view).

### Build Tasks
1. Convert `./stitch/02-product-detail-medium.html` into `/products/[slug]` (supporting both `small-parallettes` and `medium-parallettes`) with model switcher tabs (`Small ₹649` ↔ `Medium ₹1,299`).
2. Fix Stitch dimension typo (`14 × 12 × 10 cm`, not `9.5 cm`) and remove unverified `"Free Bag Incl."` unless client confirms a carry bag is included.
3. Build client-side + URL/localStorage-persisted **Cart Store** (Zustand or React Context) supporting multi-SKU carts (e.g., 1 Small + 1 Medium), quantity stepper, and real-time header badge updates.
4. Wire sticky bottom bar `Add to Cart` CTA + slide-out Cart preview or `/checkout` navigation.

### Stage 3 Verification
* [ ] Switching between Small and Medium tabs updates title, dimensions, handle diameter, price, and URL/selection state without page flicker.
* [ ] Gallery swipe/scroll + thumbnail clicks stay synced (`1/3`, `2/3`, `3/3`).
* [ ] Cart persists across browser refresh; adding both Small and Medium computes exact subtotal (`₹649 + ₹1,299 = ₹1,948`).

---

## Day 4 — Delivery Partner Rate Lookup (Shipping + COD) & Checkout UI

### Pre-Required Before Starting
* **Accounts & Credentials:** Shiprocket (or Delhivery) account created, pickup warehouse pincode & address verified, API email/password or token stored in `.env`.
* **Business Inputs:** Exact boxed weight & dimensions for 1× Small, 1× Medium, and multi-unit orders; COD fee policy (exact courier COD charge passed to customer, or delivery-partner quote).

### Build Tasks
1. Build `/api/shipping/quote` server route calling Shiprocket Serviceability API with destination `pincode`, boxed weight/dimensions, and `cod` flag (`0` for Prepaid UPI, `1` for COD).
2. Convert `./stitch/04-cart-fast-checkout.html` into `/checkout`:
   * Cart items list with quantity steppers & delete button.
   * Shipping address form (Name, 10-digit WhatsApp number, 6-digit PIN code auto-fetching city/state + live shipping quote, Street address).
   * Payment selector: **Online Payment (UPI / Cards via Razorpay)** vs. **Cash on Delivery (COD)** showing **live delivery-partner shipping fee** and **COD surcharge** (replacing Stitch's hardcoded `"Free"` and `"₹75"`).
3. Update `"The YCSTORES Promise"` card to `100 kg (tested)` and remove fake `₹1,799` strikethrough unless MRP is confirmed.

### Stage 4 Verification
* [ ] Entering valid metro/tier-2/remote pincodes (e.g., `560001`, `400001`, `110001`, `795001`) returns real courier serviceability, ETA, prepaid shipping rate, and COD extra charge.
* [ ] Entering an unserviceable or invalid pincode shows a clear inline error and blocks checkout submission.
* [ ] Server recalculates `subtotal + shippingFee + codFee` independently (never trusting client totals).

---

## Day 5 — Razorpay UPI/Card Integration, COD Flow & Order Confirmation

### Pre-Required Before Starting
* **Accounts & Credentials:** Razorpay account created (Test Mode keys `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`), business bank details/PAN submitted for KYC.
* **Notification Credentials:** Resend API key (`RESEND_API_KEY`) for email receipts to customer & `yogcalisthenics@gmail.com`.

### Build Tasks
1. Build `POST /api/orders` to validate form + pincode quote server-side, create `Order` (`PENDING`) in PostgreSQL, and either:
   * Create a Razorpay Order (`amount` in paise) for **UPI/Online**, or
   * Confirm **COD** order (with optional OTP/WhatsApp verification flag) and decrement ready stock if applicable.
2. Integrate Razorpay Checkout modal on `/checkout` (supporting UPI Intent/QR, Cards, Netbanking).
3. Build idempotent `POST /api/webhooks/razorpay` verifying `x-razorpay-signature` HMAC-SHA256 before marking order `PAID`.
4. Build `/orders/[orderNumber]` confirmation page + transactional email via Resend + WhatsApp notification link/alert to `8660849273`.

### Stage 5 Verification
* [ ] **UPI/Online Test:** Complete Razorpay Test Mode UPI payment → webhook fires → DB updates `PENDING → PAID` → confirmation page displays order ID & 15–18 day dispatch SLA.
* [ ] **Failure/Tamper Test:** Forged webhook signature returns `400`; duplicate webhook delivery is idempotent (no double stock decrement); abandoned payment keeps order `PENDING`.
* [ ] **COD Test:** Submitting COD creates `CONFIRMED_COD` order with exact courier shipping + COD charges and sends email to `yogcalisthenics@gmail.com`.

---

## Day 6 — Lightweight Admin Dashboard, Order Tracking & Legal Pages

### Pre-Required Before Starting
* **Client Details:** Legal business/proprietor name, workshop return address, warranty duration (e.g., 6 months against joint/wood failure), and damage-replacement terms (e.g., unboxing video within 48 hrs) — **mandatory for Razorpay Live KYC approval**.
* **Auth Secret:** Admin passcode/Auth credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` or Auth.js).

### Build Tasks
1. Build protected `/admin` panel:
   * View all orders, filter by status (`PENDING`, `PAID`, `CRAFTING`, `SHIPPED`, `DELIVERED`), update stock mode (`Ready Stock` / `Made-to-Order`), and trigger **One-Click Shiprocket Shipment Creation + AWB generation**.
   * Export order summary / packing slip.
2. Build public `/track` page allowing customers to look up live workshop/courier status using `Order ID + Phone`.
3. Create mandatory policy pages linked in Footer: `/policies/shipping`, `/policies/refund-warranty`, `/policies/privacy`, `/policies/terms`, `/contact`.

### Stage 6 Verification
* [ ] Unauthenticated requests to `/admin` and `/api/admin/*` return `401`/`302`.
* [ ] Creating a test shipment in Shiprocket Sandbox/Test generates an AWB and updates `/track` status.
* [ ] Every policy page renders `Ycstores`, `yogcalisthenics@gmail.com`, `+91 8660849273`, `15–18 days` dispatch, and shipping/COD terms accurately.

---

## Day 7 — SEO, Performance, Security Audit & Live Production Cutover

### Pre-Required Before Starting
* **Accounts & DNS:** Custom domain purchased (`ycstores.in` or `.com`) with DNS access; Vercel project connected to Git repo.
* **Live Credentials:** Razorpay **Live Keys** (post-KYC approval) + Shiprocket Live API token + GA4 / Meta Pixel IDs (optional for Day 1 ads).

### Build Tasks
1. Add SEO essentials: dynamic `sitemap.xml`, `robots.txt`, OpenGraph meta tags, and JSON-LD `Product` schema (`₹649` / `₹1,299`, `INR`, `Ycstores`).
2. Optimize all product images via `next/image` (WebP/AVIF, explicit dimensions, lazy loading below the fold).
3. Configure Vercel Production environment variables, connect custom domain + SSL, and point Razorpay Live Webhook to `https://<domain>/api/webhooks/razorpay`.

### Stage 7 Final Launch Verification
* [ ] Mobile Lighthouse audit on `/` and `/products/medium-parallettes`: **Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95**.
* [ ] Cross-browser & mobile viewport check (`360px`, `390px`, `768px`, `1280px`) — zero horizontal overflow, sticky bar never covers footer/buttons.
* [ ] **Live ₹1 / Real End-to-End Smoke Test:** Place 1 live UPI order and 1 COD test order, verify Razorpay webhook + email receipt + Shiprocket draft order, then cancel/refund cleanly before sharing the link publicly.
