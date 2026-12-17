# GROOVE VAULT Constitution

Project constitution for **GROOVE VAULT**, a mocked vinyl record store built for the Quickeee Software Development Intern assignment covering the final 5 screens of a shopping journey (`listing → bag → coupons → checkout → payment success`) with no backend.

## Core Principles

### I. Fixed Stack (NON-NEGOTIABLE)

The application MUST be built exclusively with React, Vite, TypeScript, and Tailwind CSS, targeting deployment on Vercel. There MUST be no backend server, no real payment gateway integration, and the application MUST NEVER collect or store real payment card details. All product catalog and coupon data MUST reside in local JSON or TypeScript data files.

**Rationale**: Enforces assignment constraints, eliminates backend/PCI-compliance scope creep, and guarantees deterministic static deployment on Vercel.

### II. One Source of Truth for Money (NON-NEGOTIABLE)

Bag items, the applied coupon, and every monetary total (MRP total, product discount, coupon discount, delivery fee, and final payable amount) MUST be derived in a single centralized store/context backed by pure calculation functions and rendered identically across every screen. Individual screens and UI components MUST NOT compute their own totals. All monetary amounts MUST be formatted in Indian currency notation (e.g., `₹1,299`, `₹12,499`) through a single shared formatter.

**Rationale**: Prevents rounding drift, inconsistent totals across screens, and duplicated pricing bugs during checkout and coupon transitions.

### III. Persistence

The shopping bag contents and applied coupon state MUST survive page refreshes using `localStorage`.

**Rationale**: Preserves user state across accidental reloads and simulates realistic client-side cart continuity without a backend database.

### IV. Responsive 360px to 1440px

All layouts MUST be designed mobile-first so the same build looks deliberate on both mobile viewports (`360px`) and desktop viewports (`1440px`). Horizontal scrolling MUST NOT occur at `360px`.

**Rationale**: Ensures mobile shoppers and desktop reviewers experience an intentional, unbroken layout across target screen widths.

### V. Bold, Human-Made UI

The visual design MUST follow an editorial record-store aesthetic: a warm cream background, near-black ink, a single loud accent (signal orange), large condensed display typography for headings, and monospace typography for prices and labels. Purple/blue AI gradients, glassmorphism, and generic dashboard cards are strictly prohibited. Every screen MUST maintain a consistent spacing scale, visible keyboard focus states, real accessible labels, and interactive tap targets of at least `44px`.

**Rationale**: Establishes a distinctive, tactile vinyl-store identity while upholding baseline accessibility and touch ergonomics.

### VI. Footer on Every Screen (NON-NEGOTIABLE)

A footer displaying the exact text `"Made with ❤️ by Aakshat Gupta"` MUST remain visible at the bottom of every screen at all times. As an explicit assignment brief requirement, this footer MUST NEVER be removed or hidden in any refactor.

**Rationale**: Satisfies a mandatory deliverable requirement across the entire user journey.

### VII. Must-Haves Before Nice-to-Haves

Optional enhancements—including search, wishlist, and animations—MUST NOT be started until the complete 5-screen core shopping flow (`listing → bag → coupons → checkout → payment success`) functions end-to-end and is deployed.

**Rationale**: Protects delivery of the core assignment flow from premature polish or feature creep.

### VIII. Consolidated Code

Source code MUST remain consolidated within few, well-organized top-level directories (`data/`, `store/`, `components/`, `screens/`) rather than fragmenting into dozens of tiny modules. Implementation MUST favor clear, readable code over clever abstractions so every line can be explained in a code review call, with explicit comments documenting money and coupon calculation logic.

**Rationale**: Keeps mental overhead low, simplifies auditing of pricing logic, and ensures full author explainability during review.

### IX. Progressive Commits

Development MUST progress incrementally: after each completed screen or feature, work MUST pause and provide the exact conventional, specific git commit message to record that milestone (for example, `feat(bag): quantity stepper, variant change, price breakdown`). Suggesting a single giant final commit is strictly prohibited.

**Rationale**: Maintains a clean, reviewable commit history that reflects incremental delivery and simplifies debugging or rollback.

## Scope & Architecture Constraints

- **Product Journey Scope**: Exactly 5 mocked shopping journey screens in sequence:
  1. Product Listing (`listing`)
  2. Shopping Bag (`bag`)
  3. Coupons (`coupons`)
  4. Checkout (`checkout`)
  5. Payment Success (`payment success`)
- **Directory Layout**: Application code MUST align cleanly under `src/` into `data/`, `store/`, `components/`, and `screens/`.
- **Mocked Payment Safety**: Checkout flows MUST use clearly mocked payment controls/states and MUST NEVER request, validate as real, or persist real credit/debit card numbers, CVVs, or sensitive PII beyond ephemeral/mocked demo inputs.

## Development Workflow & Quality Gates

- **Screen-by-Screen Delivery**: Each screen or core feature MUST be verified end-to-end (including money calculations, `localStorage` persistence, and footer visibility) before proposing its conventional commit message and moving to the next milestone.
- **Viewport Verification**: Every screen change MUST be checked at `360px` (verifying zero horizontal overflow and `>= 44px` tap targets) and `1440px` before completion.
- **Pricing & Coupon Auditability**: Pure pricing/coupon helpers MUST carry concise inline comments explaining discount rules, thresholds, delivery fee logic, and edge cases.

## Governance

This constitution supersedes all ad-hoc implementation choices for GROOVE VAULT. Any specification, plan, task list, or pull request MUST verify compliance with Core Principles I–IX before acceptance; any deviation or added complexity MUST be explicitly justified and approved via a constitutional amendment.

Amendments to this document require documenting the rationale, updating the version number according to semantic versioning (`MAJOR` for principle removals or incompatible redefinitions, `MINOR` for new principles or material expansions, `PATCH` for clarifications or wording refinements), and updating the `Last Amended` date.

**Version**: 1.0.0 | **Ratified**: 2026-12-17 | **Last Amended**: 2026-12-17
