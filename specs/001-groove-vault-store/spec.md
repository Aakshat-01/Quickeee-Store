# Feature Specification: GROOVE VAULT Vinyl Storefront (5-Screen Shopping Journey)

**Feature Branch**: `001-groove-vault-store`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Write the feature specification for GROOVE VAULT from these requirements. Cover every must-have; list nice-to-haves separately as Phase 2. Do not drop anything and do not invent extra screens."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse Records & Add Selected Format to Bag (Priority: P1)

A vinyl shopper lands on **Screen 1 (Listing)** to browse a curated catalog of at least 12 fictional vinyl records across five music genres (`Jazz`, `Rock`, `Electronic`, `Hip-Hop`, `Classical`). They see a brief loading skeleton on initial load, filter by category or sort by price (`Low to High`, `High to Low`) or discount percentage, open a format selector (bottom sheet on mobile, popover on desktop) to pick `Standard LP`, `180g Heavyweight`, or `Coloured Vinyl`, and add the record to their shopping bag while seeing the header bag counter update immediately.

**Why this priority**: Product discovery and adding a specific pressing format to the bag is the entry point of the 5-screen shopping journey; without it, no downstream bag, coupon, or checkout action can happen.

**Independent Test**: Can be fully tested by loading the Listing screen at `360px` and `1440px`, verifying the initial loading skeleton resolves into 12+ vinyl records, testing category filtering (including an empty-match state with a clear-filter recovery action) and all three sort orders, selecting different variants in the format sheet/popover, and confirming the header bag count increments accurately and persists across a page refresh.

**Acceptance Scenarios**:

1. **Given** a first-time visitor opens GROOVE VAULT, **When** the Listing screen loads, **Then** a brief loading skeleton appears before displaying at least 12 vinyl records with cover art, label/brand, album title, artist name, selling price, struck-through MRP, and computed discount percentage in Indian currency format.
2. **Given** the catalog is displayed, **When** the shopper selects a category (`Jazz`, `Rock`, `Electronic`, `Hip-Hop`, or `Classical`) or chooses a sort (`Price: Low to High`, `Price: High to Low`, or `Discount`), **Then** the product grid updates immediately to match the active filter and sort order.
3. **Given** a filter combination matches zero records (for example, an empty or unavailable filter state), **When** the grid has no matching items, **Then** an authentic record-store empty state is shown with a clear-filter action that restores the full catalog.
4. **Given** the shopper taps `Add to Bag` on any record, **When** the variant selector opens (bottom sheet on mobile viewports, popover on desktop viewports) and the shopper picks `Standard LP`, `180g Heavyweight`, or `Coloured Vinyl` and confirms, **Then** the variant's adjusted MRP, selling price, and discount percentage remain consistent with the card/bag, the item is added to the bag, and the header bag badge increments.

---

### User Story 2 - Manage Bag Items, Variants & Price Breakdown (Priority: P1)

A shopper opens **Screen 2 (Bag)** from the header bag icon to review chosen pressings, adjust quantities with steppers, remove items, or switch a line item's format variant directly inside the bag. They inspect a unified price breakdown—total MRP, product discount, coupon discount, delivery fee, and final payable amount—plus total savings and a live free-delivery progress prompt before proceeding toward coupons or checkout.

**Why this priority**: The bag is the transactional hub where quantities, format variants, delivery thresholds, and pricing transparency are controlled before checkout.

**Independent Test**: Can be fully tested by navigating to the Bag with items, incrementing/decrementing quantities, changing an item's variant to match another existing line item (verifying automatic line merge), checking the delivery threshold transition at `₹999` (`₹49` fee and `"Add ₹X more for free delivery"` below threshold; `₹0` above), removing all items to verify the empty-bag state and route back to Listing, and reloading the page to confirm bag state persists.

**Acceptance Scenarios**:

1. **Given** items are in the bag, **When** the shopper views the Bag screen, **Then** each line item shows cover image, album name, selected variant, unit/line price, quantity stepper, remove action, and variant selector, alongside a price breakdown showing Total MRP, Product Discount, Coupon Discount, Delivery Fee, Final Payable, and highlighted Total Savings.
2. **Given** the bag contains Record A in `Standard LP` and Record A in `180g Heavyweight` as two separate lines, **When** the shopper changes the `Standard LP` line's variant to `180g Heavyweight`, **Then** the two lines merge into a single `180g Heavyweight` line with summed quantity and recalculated totals.
3. **Given** the qualifying bag subtotal is `₹999` or less, **When** the price breakdown renders, **Then** the delivery fee is `₹49` and a message reads `"Add ₹X more for free delivery"` (where `X` is the exact remaining amount to exceed `₹999`); when the subtotal exceeds `₹999`, the delivery fee becomes `₹0` (Free).
4. **Given** the bag is empty (either initially or after removing all items), **When** the shopper views the Bag screen, **Then** a helpful empty-bag state is shown with a primary action returning directly to the Listing screen.

---

### User Story 3 - Browse, Validate & Apply Coupons (Priority: P2)

A shopper navigates from the Bag to **Screen 3 (Coupons)** to inspect at least 5 promotional coupons grouped into **Available** and **Unavailable** sections, see exact unlock reasons on unavailable coupons, apply an eligible flat or percentage-with-cap offer (or enter a coupon code manually with clear validation feedback), and return to the Bag with recalculated totals.

**Why this priority**: Coupons directly modify payable amounts and introduce critical business rules (minimum order calculation base, mutual exclusivity, automatic invalidation when bag value drops), making them essential to the shopping journey right after the core bag.

**Independent Test**: Can be fully tested by opening Coupons from the Bag, verifying 5+ coupons (mix of flat ₹ off and percentage-off-with-cap) are grouped accurately into Available vs Unavailable based on bag subtotal after product discounts and before delivery fee, testing manual entry for unknown, below-minimum, and expired codes, applying a valid coupon and confirming single-coupon enforcement and automatic return to Bag with updated totals, and then reducing bag quantity below the coupon minimum to verify the coupon is automatically removed with a visible notice.

**Acceptance Scenarios**:

1. **Given** a shopper opens the Coupons screen with a non-empty bag, **When** coupons are evaluated against the bag subtotal after product discounts and before delivery fee, **Then** at least 5 coupons (including both flat discounts such as `₹200 off` and percentage-with-cap discounts such as `15% off up to ₹300`) are displayed with code, title, description, minimum order requirement, and expiry date, grouped into `Available` and `Unavailable` with a specific reason on every unavailable coupon (e.g., `"Add ₹240 more to unlock"` or expiry notice).
2. **Given** an eligible coupon is selected or entered manually, **When** the shopper applies it, **Then** only that single coupon becomes active (replacing any prior coupon), the shopper is returned to the Bag screen, and the Bag displays the applied coupon badge with a remove option and updated coupon discount and payable total.
3. **Given** the shopper submits a manual coupon code that is unknown, below the minimum order threshold, or expired, **When** validation runs, **Then** a clear, product-appropriate error message explains the exact failure reason without leaving the screen or altering active discounts.
4. **Given** a coupon with a minimum order threshold is currently applied, **When** the shopper reduces item quantities or removes items in the Bag so that the bag subtotal after product discounts drops below that coupon's minimum, **Then** the coupon is automatically removed and a visible notice informs the shopper why it was removed.

---

### User Story 4 - Complete Checkout & Payment Validation (Priority: P1)

A shopper proceeds from the Bag to **Screen 4 (Checkout)** where their order summary stays visible at all times (sticky summary bar on mobile, dedicated side panel on desktop), selects or mocks editing/adding a delivery address, chooses from four payment methods (`UPI`, `Card`, `Net Banking`, or `Cash on Delivery`), completes method-specific validation, and submits payment for the exact payable amount.

**Why this priority**: Checkout is the conversion step tying together address selection, live order summary visibility, payment validation rules, and failure handling before order confirmation.

**Independent Test**: Can be fully tested by opening Checkout from a populated Bag, testing address change/add-new interactions, validating all four payment modes (`UPI` app chips + `name@bank` format check + `fail@upi` error/retry path; `Card` 4-digit grouping + Visa/Mastercard/RuPay detection + non-past `MM/YY` + CVV + name; `Net Banking` quick picks + full list; `Cash on Delivery` eligibility strictly under `₹5,000`), verifying the Pay button displays the exact payable total and blocks submission while invalid or processing, and completing a valid payment.

**Acceptance Scenarios**:

1. **Given** the shopper is on Checkout, **When** viewing the saved delivery address card, **Then** they can switch between mocked saved addresses or add a new mocked address inline/via modal without leaving Checkout, while the order summary remains continuously visible (sticky bar on mobile, side panel on desktop).
2. **Given** the shopper selects **UPI**, **When** they choose a quick app (`Google Pay`, `PhonePe`, or `Paytm`) or enter a UPI ID, **Then** valid UPI ID formatting is enforced; entering `fail@upi` and clicking Pay transitions through processing and triggers a clear payment failure state with a retry option.
3. **Given** the shopper selects **Card**, **When** they type a card number, expiry (`MM/YY`), CVV, and cardholder name, **Then** the card number formats in groups of four digits, detects Visa/Mastercard/RuPay network prefixes, rejects past expiry dates, and keeps all card input strictly mocked in transient form state (never storing or transmitting real card credentials).
4. **Given** the shopper views **Net Banking** or **Cash on Delivery (COD)**, **When** the payable total is `₹5,000` or higher, **Then** COD is hidden or disabled with an explicit reason stating COD is only available under `₹5,000`; when payable is under `₹5,000`, COD is selectable without extra form fields.
5. **Given** a valid payment method is ready, **When** the shopper clicks the Pay button (labeled with the exact payable amount), **Then** the button enters a processing state that prevents duplicate submissions until payment succeeds or fails.

---

### User Story 5 - Order Confirmation & Post-Purchase Reset (Priority: P1)

Upon successful mocked payment, the shopper lands on **Screen 5 (Payment Success)** showing a tasteful confirmation animation, generated order ID, exact amount paid, payment method used, order date and time, ordered item summary, and an estimated delivery date 4 days after purchase, with a `"Continue shopping"` action that resets the bag and coupon and returns to the Listing screen.

**Why this priority**: Completing the 5-screen journey cleanly provides order confirmation closure and resets shopping state for subsequent browsing.

**Independent Test**: Can be fully tested by completing a valid checkout payment, confirming all required confirmation metadata (order ID, exact paid amount matching checkout payable, payment method label, formatted date/time, line items, and estimated delivery date = order date + 4 days) renders cleanly with the confirmation animation, and clicking `"Continue shopping"` to verify the bag and applied coupon are cleared both in the UI and across a subsequent page refresh.

**Acceptance Scenarios**:

1. **Given** a checkout payment succeeds, **When** the Payment Success screen appears, **Then** it displays a tasteful success animation, unique mocked Order ID, exact amount paid, chosen payment method, order timestamp, item summary, and estimated delivery date set to 4 calendar days from the order date.
2. **Given** the shopper is on the Payment Success screen, **When** they click `"Continue shopping"`, **Then** the bag and applied coupon are cleared (including persisted storage) and the shopper is returned to the Listing screen with a bag count of `0`.

---

### Phase 2 Enhancements (Out of MVP Scope Until Core 5-Screen Flow Is Complete & Deployed)

Nice-to-have additions deferred until all 5 must-have screens work end-to-end and are deployed:
- Catalog text search across album titles, artists, and record labels.
- Wishlist / saved-for-later vinyl toggling across Listing and Bag.
- Additional motion/micro-interactions beyond the initial Listing loading skeleton and Payment Success confirmation animation.

### Edge Cases

- **No matching filter**: Category filter or combined filter state yielding zero items displays a clear empty state with a single-click reset to show all records.
- **Direct access to Bag / Coupons / Checkout / Success without state**: Visiting Bag with no items shows the empty-bag state linking back to Listing; visiting Checkout with an empty bag redirects or prompts cleanly back to Listing/Bag rather than allowing a `₹0` checkout; visiting Payment Success without a completed order gracefully routes back to Listing/Bag instead of rendering broken/undefined order details.
- **Variant change collision in Bag**: Changing a line item's variant to a variant that already exists for the same record in the bag MUST merge quantities into one line rather than creating duplicate rows or losing items.
- **Coupon invalidation after Bag mutation**: Reducing quantity or removing an item after applying a coupon so the post-product-discount subtotal falls below the coupon's minimum MUST immediately remove the coupon and display a clear explanation banner/toast in the Bag.
- **Boundary pricing values**:
  - Subtotal of exactly `₹999`: delivery fee is `₹49` with `"Add ₹1 more for free delivery"` (free delivery requires strictly above `₹999`).
  - Subtotal of `₹1,000` or more: delivery fee is `₹0` (`Free`).
  - Payable of exactly `₹5,000`: Cash on Delivery is unavailable (`under ₹5,000` strictly means `< ₹5,000`).
  - Payable of `₹4,999`: Cash on Delivery is available.
- **Double-submit prevention**: Rapid multiple clicks on the Checkout Pay button while payment is processing MUST NOT trigger duplicate orders or corrupted state.
- **Small viewport (`360px`) & Refresh persistence**: No horizontal scrolling at `360px` on any of the 5 screens; refreshing on Listing, Bag, Coupons, or Checkout preserves bag items and applied coupon.

## Requirements *(mandatory)*

### Functional Requirements

#### Global & Storefront Standards
- **FR-001**: The application MUST consist strictly of the 5 specified shopping journey screens: Listing, Bag, Coupons, Checkout, and Payment Success (no extra screens).
- **FR-002**: Every monetary value across all 5 screens MUST be calculated from a single unified source of truth and formatted in Indian currency style (e.g., `₹1,299`, `₹12,499`) via one shared formatting rule.
- **FR-003**: Shopping bag items and the currently applied coupon MUST persist across browser page refreshes.
- **FR-004**: A footer containing the exact text `"Made with ❤️ by Aakshat Gupta"` MUST remain visible at the bottom of every screen at all times.
- **FR-005**: All 5 screens MUST operate cleanly across viewports from `360px` to `1440px` with zero horizontal overflow at `360px`, accessible form labels, visible focus indicators, legible contrast, and interactive tap targets of at least `44px`.
- **FR-006**: All empty states, validation errors, and status notices MUST use clear, realistic vinyl-store copy with no placeholder text.

#### Catalog & Screen 1 — Listing
- **FR-007**: The catalog MUST contain at least 12 distinct vinyl records by fictional artists and fictional albums across 5 categories: `Jazz`, `Rock`, `Electronic`, `Hip-Hop`, and `Classical`.
- **FR-008**: Each vinyl record MUST include a cover image (sourced from Unsplash/Pexels), brand/record label, album name, artist name, category, selling price, struck-through MRP, and a discount percentage derived mathematically from MRP and selling price.
- **FR-009**: Each record MUST support 3 format variants (`Standard LP`, `180g Heavyweight`, `Coloured Vinyl`); if a variant adjusts pricing, its MRP, selling price, computed discount percentage, and downstream bag/checkout totals MUST stay mathematically consistent everywhere.
- **FR-010**: The Listing screen MUST provide a brief loading skeleton on initial load, category filtering (`All` plus the 5 genres), sorting (`Price: Low to High`, `Price: High to Low`, and `Discount`), a header bag icon with live item count, and an empty-filter state with a clear-filter action.
- **FR-011**: Selecting `Add to Bag` on a record MUST open a format variant selector rendered as a bottom sheet on mobile viewports and a popover/dialog on desktop viewports before adding the chosen variant to the bag.

#### Screen 2 — Bag
- **FR-012**: The Bag screen MUST display each line item with cover image, album name, selected variant, pricing, quantity stepper (decrement/increment, with decrementing from `1` either removing or offering remove), explicit remove button, and an in-bag variant selector.
- **FR-013**: Changing a line item's variant in the Bag to a variant of the same record already present in the Bag MUST merge the two entries into a single line item with combined quantity.
- **FR-014**: The Bag price breakdown MUST display Total MRP, Product Discount, Coupon Discount, Delivery Fee, Final Payable, and highlighted Total Savings.
- **FR-015**: Delivery MUST be free (`₹0`) when the qualifying subtotal is strictly above `₹999`, and `₹49` otherwise; when `₹49` applies, the screen MUST display `"Add ₹X more for free delivery"` with the exact remaining rupee amount.
- **FR-016**: The Bag screen MUST provide navigation to the Coupons screen, display any currently applied coupon with a remove button, and show an empty-bag state linking back to the Listing screen when empty.

#### Screen 3 — Coupons
- **FR-017**: The Coupons screen MUST provide at least 5 coupons featuring code, title, description, minimum order threshold, and expiry date, containing a mix of flat rupee discounts (e.g., `₹200 off`) and percentage-with-cap discounts (e.g., `15% off up to ₹300`), including at least one expired or threshold-testing case so validation states are demonstrable.
- **FR-018**: Coupon eligibility MUST be evaluated strictly on the **bag subtotal after product discounts and before delivery fee**.
- **FR-019**: Coupons MUST be grouped into **Available** and **Unavailable** sections, with every unavailable coupon displaying the exact reason it cannot be applied (e.g., `"Add ₹240 more to unlock"` or expired status).
- **FR-020**: Only one coupon MAY be applied at any time; applying a coupon MUST automatically return the shopper to the Bag screen with recalculated totals.
- **FR-021**: Manual coupon code entry MUST validate the code and show distinct, clear error messages for unknown codes, orders below the minimum threshold, and expired codes.
- **FR-022**: If subsequent Bag modifications cause the bag subtotal after product discounts to drop below an applied coupon's minimum order requirement, the coupon MUST be removed automatically and a visible notice MUST inform the shopper.

#### Screen 4 — Checkout
- **FR-023**: The Checkout screen MUST display a saved delivery address card with mocked options to change the selected address or add a new address.
- **FR-024**: The order summary (items and full unified price breakdown) MUST remain visible at all times during Checkout (sticky bar on mobile, side panel on desktop).
- **FR-025**: Checkout MUST support 4 payment methods with method-specific rules:
  - **UPI**: quick options (`Google Pay`, `PhonePe`, `Paytm`) and a UPI ID field with format validation (`handle@provider`); entering `fail@upi` MUST simulate a payment failure with a clear error message and retry action.
  - **Card**: mocked inputs for card number (auto-grouped in fours), `MM/YY` expiry (validated not in the past), CVV, and cardholder name, with automatic Visa/Mastercard/RuPay detection from the card prefix; real card data MUST never be persisted or sent externally.
  - **Net Banking**: popular bank quick-pick buttons plus a full selectable bank list.
  - **Cash on Delivery (COD)**: available strictly when Final Payable is under `₹5,000`, and hidden or disabled with an explicit explanation when Final Payable is `₹5,000` or more.
- **FR-026**: The Checkout Pay button MUST display the exact Final Payable amount, remain disabled until the active payment method (and delivery address) is valid, and enter a processing state upon submission that blocks duplicate clicks/submissions.

#### Screen 5 — Payment Success
- **FR-027**: Upon successful mocked payment, the Payment Success screen MUST render a tasteful confirmation animation, generated Order ID, exact amount paid, payment method used, order date and time, ordered item summary, and estimated delivery date (`order date + 4 days`).
- **FR-028**: Clicking `"Continue shopping"` on Payment Success MUST clear the bag and applied coupon (including persisted state) and return the shopper to the Listing screen.

### Key Entities

- **Vinyl Record**: A catalog item identified by unique ID, album title, artist name, brand/record label, genre category (`Jazz`, `Rock`, `Electronic`, `Hip-Hop`, `Classical`), cover image URL, base MRP, base selling price, and supported format variants.
- **Format Variant**: One of `Standard LP`, `180g Heavyweight`, or `Coloured Vinyl`, defining any price/MRP adjustment applied to a vinyl record while keeping discount percentage derived consistently.
- **Bag Line Item**: A pair of `(Vinyl Record, Format Variant)` with quantity (`>= 1`), derived unit MRP, unit selling price, line MRP, and line selling price.
- **Coupon**: A promotional rule with code, title, description, discount type (`flat` or `percentage_with_cap`), discount value, optional max cap, minimum order threshold (evaluated against post-product-discount bag subtotal before delivery fee), and expiry date.
- **Price Breakdown**: Derived summary containing `totalMrp`, `productDiscount`, `bagSubtotal` (after product discount, before delivery and coupon), `couponDiscount`, `deliveryFee`, `payable`, `totalSavings`, and `amountForFreeDelivery`.
- **Delivery Address**: Mocked customer shipping contact and street/city/PIN details selectable or creatable on Checkout.
- **Order Confirmation**: Transient completed order snapshot containing order ID, items, unified price breakdown paid, payment method label, order timestamp, and estimated delivery date (`+4 days`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A shopper can complete the full 5-screen flow—browsing the catalog, adding at least two variant-adjusted records, adjusting quantities/variants in the Bag, applying an eligible Coupon, completing valid Checkout, and reaching Payment Success—end-to-end with zero calculation discrepancies across any screen.
- **SC-002**: 100% of catalog items (12+ records across all 5 categories) display valid images, Indian-formatted MRP and selling prices, and mathematically accurate discount percentages across all 3 format variants.
- **SC-003**: Bag contents and applied coupon survive browser refreshes at any stage prior to `"Continue shopping"`, and clear completely when `"Continue shopping"` is clicked on Payment Success.
- **SC-004**: All 5 screens render cleanly at both `360px` and `1440px` widths with `0px` horizontal overflow at `360px`, interactive targets `>= 44px`, and the `"Made with ❤️ by Aakshat Gupta"` footer visible at all times.
- **SC-005**: Every edge-case guard functions as specified: `₹999` vs `₹1,000` delivery fee boundary, coupon auto-removal with notice on subtotal drop, manual coupon error states (unknown, below minimum, expired), `₹5,000` COD cutoff, `fail@upi` retry flow, and double-submit locking during payment processing.

## Assumptions

- **Delivery Fee Threshold Base**: Free delivery (`above ₹999`) is evaluated on the bag subtotal after product discounts and before coupon discount and delivery fee, ensuring applying a promotional coupon does not unexpectedly add a `₹49` delivery charge.
- **Discount Percentage Rounding**: Record discount percentages are rounded to the nearest whole percentage based on `(MRP - Selling Price) / MRP × 100`.
- **Variant Pricing Model**: Variant price adjustments apply consistently to both selling price and MRP (for example, fixed format surcharges added to base selling price and base MRP) so discounted percentages remain well-defined and positive.
- **Coupon Expiry Reference**: Coupon expiry dates are evaluated against the shopper's current local date, with at least one expired coupon included in the dataset so expired-code validation can be tested deterministically.
- **Quantity Limits**: Individual line-item quantities start at `1` when added to the bag and have a sensible upper bound (or positive integer stepping) appropriate for a vinyl storefront, with decrementing at `1` either removing the item or prompting removal via the delete control.
- **Mocked Address & Order Data**: Checkout ships with at least one pre-populated Indian mocked delivery address (e.g., Bengaluru/Mumbai/Delhi format with 6-digit PIN) and allows switching or adding mocked addresses in session memory; order IDs are generated deterministically or uniquely client-side upon mocked payment completion.
