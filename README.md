# GROOVE VAULT

**GROOVE VAULT** is a mocked vinyl record storefront built for the Quickeee Software Development Intern assignment. It models the final 5 screens of an e-commerce shopping journey (**Listing → Bag → Coupons → Checkout → Payment Success**) with zero backend, local TypeScript catalog/coupon data, and deterministic client-side pricing.

> **Live Demo**: `https://<your-vercel-project>.vercel.app` _(placeholder — update once deployed to Vercel)_

---

## Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: `lucide-react`
- **Tests**: Vitest (`vitest run`)
- **Deployment Target**: Vercel (static `dist/` build)

---

## Setup, Run & Build Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Type-check and build production bundle (dist/)
npm run build

# Preview production build locally
npm run preview

# Run unit tests
npm test
```

---

## Screenshots

_(Placeholders — add captures at `360px` mobile and `1440px` desktop after completing and deploying all 5 screens.)_

| Screen | Mobile (`360px`) | Desktop (`1440px`) |
|---|---|---|
| 1. Listing & Variant Picker | `<!-- Add screenshot -->` | `<!-- Add screenshot -->` |
| 2. Bag & Price Breakdown | `<!-- Add screenshot -->` | `<!-- Add screenshot -->` |
| 3. Coupons (Available / Unavailable) | `<!-- Add screenshot -->` | `<!-- Add screenshot -->` |
| 4. Checkout & Payment Validation | `<!-- Add screenshot -->` | `<!-- Add screenshot -->` |
| 5. Payment Success | `<!-- Add screenshot -->` | `<!-- Add screenshot -->` |

---

## Thought Process & Architecture Notes

### Design Direction
GROOVE VAULT uses an **editorial indie record-store** visual system: warm cream paper (`#F6F1E7`), near-black ink (`#141210`), a single high-contrast signal orange accent (`#FF4D00`), condensed uppercase display headings (`Barlow Condensed`), and tabular monospace numerals (`IBM Plex Mono`) for every price, discount, and coupon code. I intentionally avoided soft gradients, glassmorphism, and generic dashboard cards so the storefront feels tactile—closer to a printed crate-digging catalog and receipt—while maintaining `>= 44px` tap targets, clear focus rings, real form labels, and the persistent `"Made with ❤️ by Aakshat Gupta"` footer on every screen.

### Key Architectural Decisions
- **Single Totals Engine**: Every monetary number—variant-adjusted MRP, selling price, discount percentage, product discount, coupon discount, delivery fee, payable total, and total savings—is derived in one pure module (`src/store/money.ts`) and consumed through one React Context store (`src/store/cartStore.tsx`). Screens never calculate their own totals, and all amounts use one `Intl.NumberFormat('en-IN')` formatter rounded to whole rupees (`₹1,299`).
- **Explicit Coupon & Delivery Rules**:
  - Delivery is free (`₹0`) when the post-product-discount bag subtotal exceeds `₹999` (`₹1,000+`), otherwise `₹49` with a live `"Add ₹X more for free delivery"` prompt.
  - Coupon eligibility is always judged on that same **post-product-discount, pre-delivery bag subtotal**, so applying a coupon never triggers an unexpected delivery fee.
  - Only one coupon applies at a time (supporting both flat rupee cuts and percentage-with-cap offers), and reducing bag value below an active coupon's minimum automatically removes the coupon with a visible notice rather than silently keeping an invalid discount.
- **State-Based Screen Routing**: Navigating between the 5 screens uses a typed screen state (`listing | bag | coupons | checkout | success`) lightly synced with `window.location.hash`. For a bounded 5-screen flow, this avoids router boilerplate and Vercel rewrite edge cases while making guards trivial (preventing empty-bag checkout or orphaned success views).
- **`localStorage` Persistence**: Only `{ items, appliedCouponCode }` are persisted under `groove_vault_state_v1`. Derived prices and totals are always recomputed fresh from the catalog and coupon definitions on load so cached totals can never drift.

### Trade-Offs (Mocked Scope)
- **No Backend or Database**: All 14 vinyl records (`src/data/catalog.ts`), 6 coupons, mocked Indian addresses, and banks (`src/data/coupons.ts`) live in static local TypeScript files; order IDs are generated client-side.
- **Mocked Payments**: UPI (`fail@upi` simulates failure + retry), Card (4-digit grouping, Visa/Mastercard/RuPay detection, non-past `MM/YY`), Net Banking, and Cash on Delivery (`< ₹5,000` only) are simulated purely in-browser. Card inputs remain strictly transient in checkout component state and are never saved to `localStorage` or sent anywhere.

### What I Would Improve With More Time
1. **Phase 2 Storefront Polish**: Add instant text search across album/artist/label, a persisted wishlist/crate-save toggle, and subtle sleeve/turntable micro-interactions once the 5-screen flow is live.
2. **Automated Browser E2E Coverage**: Add Playwright tests exercising the full 5-screen purchase flow, refresh persistence, `fail@upi` retry, and `0px` horizontal overflow checks at `360px` and `1440px`.
3. **Real Backend & Payment Sandbox**: Move catalog, inventory locking, coupon validation, and order records behind an API with a Razorpay or Stripe test-mode webhook flow.
