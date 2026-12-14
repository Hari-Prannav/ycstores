# YCSTORES — Design System (`DESIGN.md`)

Extracted from Stitch Project **Ycstores Parallettes E-Commerce UI** (`projects/10567582643167843728`) — Theme: **Warm Earth & Workshop Minimal** (`LIGHT` mode, `ROUND_EIGHT` geometry) and verified across the 4 exported screen HTML files in `./stitch/`.

---

## 1. Color Palette

### 1.1 Core Semantic Tokens (Tailwind / Material 3 Surface System)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `primary` | `#94451f` | Primary CTAs, active price highlights, section eyebrows, pulsing workshop dots |
| `primary-container` | `#b35d35` | Hover/filled secondary primary banner surfaces |
| `on-primary` | `#ffffff` | Text & icons on `primary` buttons/pills |
| `primary-fixed` | `#ffdbcd` | Active step badges, hero accents, subtle highlight chips |
| `primary-fixed-dim` | `#ffb597` | Accent text/eyebrows on dark contrast sections |
| `on-primary-fixed` | `#360f00` | Text on `primary-fixed` badges |
| `on-primary-fixed-variant` | `#79310c` | High-contrast terracotta label accents |
| `inverse-primary` | `#ffb597` | Icons/eyebrows inside dark `inverse-surface` panels |
| `secondary` | `#635d57` | Secondary text, subtle badges |
| `on-secondary` | `#ffffff` | Text on `secondary` |
| `secondary-container` | `#eae1d9` | Top announcement ticker, batch badges |
| `on-secondary-container` | `#69635d` | Text inside announcement ticker / secondary chips |
| `secondary-fixed` | `#eae1d9` | Hover state for UPI option pills |
| `secondary-fixed-dim` | `#cdc5be` | Muted copy on dark `inverse-surface` sections |
| `tertiary` | `#52604e` | Operational trust badges (verified, lock, encrypted, safe load) |
| `tertiary-container` | `#6b7866` | Custom inquiry icon badge background |
| `tertiary-fixed` | `#d8e7d0` | "Natural Timber" / verification pill fills |
| `on-tertiary-fixed` | `#131e11` | Text on `tertiary-fixed` pills |
| `on-tertiary-fixed-variant` | `#3d4a3a` | Helper micro-labels |
| `surface` / `background` | `#fcf9f4` | Main warm limestone page canvas |
| `surface-bright` | `#fcf9f4` | Bright elevated canvas |
| `surface-container-lowest` | `#ffffff` | Elevated cards, active segmented tabs, sticky drawer surface |
| `surface-container-low` | `#f6f3ee` | Input backgrounds, spec cards, dispatch notice cards |
| `surface-container` | `#f0ede9` | Segmented control tracks, table headers, subtle badges |
| `surface-container-high` | `#ebe8e3` | Checkout badges, promise banner |
| `surface-container-highest` | `#e5e2dd` | Variant pill backgrounds |
| `surface-dim` | `#dcdad5` | Hero muted trust badges |
| `on-surface` / `on-background` | `#1c1c19` | Primary headings, active body text, sticky bar dark CTA |
| `on-surface-variant` | `#55433c` | Supporting paragraphs, inactive tab labels, form labels |
| `outline` | `#88736a` | Form icons, metric labels, footer links |
| `outline-variant` | `#dbc1b8` | Subtle warm hairline dividers / copyright text |
| `inverse-surface` | `#31302d` | Dark engineering showcase panels, hero overlay scrim, dark sticky CTAs |
| `inverse-on-surface` | `#f3f0eb` | Light text inside dark engineering panels |
| `error` | `#ba1a1a` | Delete action hover, validation error state |
| `error-container` | `#ffdad6` | Error banner background |
| `on-error-container` | `#93000a` | Error banner text |
| `whatsapp` | `#25D366` | Floating WhatsApp FAB & maker contact indicator dot |

### 1.2 Theme Override & Section-Specific Extended Hexes (Observed in Stitch Project & HTML)

* **Design Theme Brand Accent Override (`customColor` / `overridePrimaryColor`):** `#c86d44` (hover `#b85b32`) — mapped to `#94451f` (`primary`) in the generated Material tonal palette.
* **Design Theme Warm Neutral References (`designMd`):** `#faf7f2` (canvas), `#f4efe6` (oatmeal card/track), `#2d2924` (roasted oak charcoal), `#6c7a67` (workshop sage), `#e7e1d7` / `#dcd4c6` (milled dowel hairlines).
* **Dark Apparatus Showcase Band (`01-storefront.html`):**
  * Section background: `#181513`
  * Product card surface: `#24201d` with `#3d3835` border
  * Spec sub-cell surface: `#1c1917` with `#35302c` border
  * Muted spec label: `#a89991`, muted body: `#cdc5be` / `#dcdad5`
* **Editorial Warm Bands (`01-storefront.html`):**
  * Craftsmanship band background: `#fbf8f3` (border `#e5e0d7`)
  * Card borders: `#e8e4de` / `#ebe5dc`
  * Talk with the Maker band background: `#eee9e0` (border `#e2dcd1`, card border `#ddd5c7`, item border `#ece7de`)

---

## 2. Typography

* **Display / Editorial Serif:** `Newsreader` (Google Fonts, optical size `6..72`, weights `400..700`, normal & italic)
* **UI / Body / Numeric Sans:** `Plus Jakarta Sans` (Google Fonts, weights `400, 500, 600, 700`)
* **Iconography:** `Material Symbols Outlined` (`opsz 20..48, wght 100..700`)

| Token | Font Family | Size | Weight | Line Height | Letter Spacing | Typical Use |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `Newsreader` | `48px` | `500` | `56px` | `-0.02em` | Desktop hero headlines |
| `display-lg-mobile` | `Newsreader` | `34px` | `500` | `40px` | `-0.015em` | Mobile hero & page headers |
| `headline-lg` | `Newsreader` | `32px` | `500` | `40px` | `-0.01em` | Desktop section titles |
| `headline-lg-mobile` | `Newsreader` | `26px` | `500` | `32px` | `-0.01em` | Mobile section & PDP titles |
| `headline-md` | `Plus Jakarta Sans` | `22px` | `700` | `28px` | `-0.01em` | Sub-section headers & sticky bar total price |
| `headline-sm` | `Plus Jakarta Sans` | `18px` | `600` | `24px` | `-0.005em` | Card titles, navbar wordmark (`tracking-[0.18em]`), price chips |
| `body-lg` | `Plus Jakarta Sans` | `16px` | `400` | `26px` | — | Lead narrative copy |
| `body-md` | `Plus Jakarta Sans` | `14px` | `400` | `22px` | — | Default body text & form inputs |
| `body-sm` | `Plus Jakarta Sans` | `12px` | `400` | `18px` | — | Helper text, card descriptions, table cells |
| `label-lg` | `Plus Jakarta Sans` | `14px` | `600` | `20px` | `0.01em` | Primary buttons, spec values, nav links |
| `label-md` | `Plus Jakarta Sans` | `12px` | `600` | `16px` | `0.02em` | Form labels, secondary buttons, prices |
| `label-sm` | `Plus Jakarta Sans` | `10px` | `700` | `14px` | `0.05em` | Uppercase eyebrows, status pills, badge counters |

---

## 3. Shape, Spacing & Elevation

* **Border Radius:** `DEFAULT: 0.25rem` (`4px`), `lg: 0.5rem` (`8px`), `xl: 0.75rem` (`12px`), `full: 9999px` (pills/avatars). *(Theme spec also allows `1rem` for modal/bottom sheets.)*
* **Spacing Scale:**
  * `space-xs`: `0.25rem` (`4px`)
  * `space-sm`: `0.5rem` (`8px`)
  * `space-md` / `gutter` / `margin`: `1rem` (`16px`)
  * `space-lg` / `gutter-md` / `margin-md`: `1.5rem` (`24px`)
  * `space-xl` / `margin-lg`: `2.5rem` (`40px`)
  * `gutter-lg`: `2rem` (`32px`)
* **Responsive Grid:**
  * Mobile `< 640px`: 4-col, `1rem` margins/gutters, `4.5rem` (`pb-32` / `pb-24`) bottom clearance for sticky conversion bar + WhatsApp FAB.
  * Tablet `640px–1024px`: 8-col, `1.5rem` margins/gutters.
  * Desktop `> 1024px`: 12-col, max-width `1200px` centered, `2.5rem` margins, `2rem` gutters.
* **Shadows:**
  * Top App Bar: `0 1px 8px rgba(0,0,0,0.03)` with `backdrop-blur-xl`
  * Sticky Bottom Bar: `0 -8px 24px rgba(45,41,36,0.08)`
  * Floating Drawer / WhatsApp FAB: `0 12px 32px -4px rgba(45,41,36,0.12)` (or `0.24` on green FAB)

---

## 4. Extracted Screen Inventory (`./stitch/`)

| Screen | Stitch ID | Local Code & Render | Local Image Assets Referenced |
| :--- | :--- | :--- | :--- |
| **Storefront** | `04fa9e101e07470d9bebe4ddad0daf1c` | [01-storefront.html](file:///e:/d2c/stitch/01-storefront.html) / [01-storefront.jpg](file:///e:/d2c/stitch/01-storefront.jpg) | `hero-workshop.jpg`, `small-parallettes.jpg`, `medium-parallettes.jpg`, `joinery-mortise.jpg` |
| **Product Detail (Medium)** | `b5cb6cf2a4d340d8902bfbd70489e131` | [02-product-detail-medium.html](file:///e:/d2c/stitch/02-product-detail-medium.html) / [02-product-detail-medium.png](file:///e:/d2c/stitch/02-product-detail-medium.png) | `medium-pair-sand.jpg`, `joinery-mortise.jpg`, `hero-workshop.jpg` |
| **Specs & Craftsmanship Guide** | `bad16fa0ae4d45509ca5627defbab76c` | [03-specs-craftsmanship-guide.html](file:///e:/d2c/stitch/03-specs-craftsmanship-guide.html) / [03-specs-craftsmanship-guide.png](file:///e:/d2c/stitch/03-specs-craftsmanship-guide.png) | `hero-workshop.jpg`, `joinery-mortise.jpg` |
| **Cart & Fast Checkout** | `f62921d3e3964865bf098a2b88a3257f` | [04-cart-fast-checkout.html](file:///e:/d2c/stitch/04-cart-fast-checkout.html) / [04-cart-fast-checkout.png](file:///e:/d2c/stitch/04-cart-fast-checkout.png) | `medium-pair-sand.jpg` |

---

## 5. Mandatory Data Corrections (Stitch Prototype → Client Spec)

Before converting the Stitch HTML into Next.js components, override these placeholder values found in the generated templates:

1. **Shipping Cost:** Stitch displays `"PAN-INDIA FREE SHIPPING"` (`01-storefront.html`) and `"Pan-India Free"` / `"Free Ship"` (`04-cart-fast-checkout.html`). **Override to:** Shipping is **extra, calculated at checkout based on delivery partner & pincode**.
2. **COD Charge:** Stitch hardcodes `₹75` (`04-cart-fast-checkout.html`). **Override to:** Dynamic COD surcharge returned by the delivery partner (Shiprocket/Delhivery) or a client-configured tier.
3. **Small Dimensions:** `02-product-detail-medium.html` JS object has `14 × 12.0 × 9.5 cm`; `03-specs-craftsmanship-guide.html` has `14 × 12 × 10 cm`. **Standardize to:** `14 × 12 × 10 cm` (`Ø 3 cm` handle).
4. **Safe Weight Limit:** `04-cart-fast-checkout.html` promise card says `180kg`. **Standardize to:** `100 kg (tested)` across every screen.
5. **Payment & Workshop Placeholders:** Replace hardcoded VPAs (`ycstores@icici`, `yogcalisthenics@okhdfcbank`), unverified `"Free Bag Incl."`, `"₹1,799"` strikethrough MRP, and `"Karnataka, India"`/`"Bangalore workshop"` copy with verified client details and real Razorpay/UPI gateway checkout.
