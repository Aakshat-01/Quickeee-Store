import type { VariantId, VinylRecord } from '../data/catalog';
import { VARIANT_OPTIONS } from '../data/catalog';
import type { Coupon } from '../data/coupons';

export const FREE_DELIVERY_ABOVE = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_PAYABLE = 5000;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Format whole rupees in Indian grouping (e.g. ₹1,299, ₹12,499). */
export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export interface VariantPricing {
  variantId: VariantId;
  variantLabel: string;
  unitPrice: number;
  unitMrp: number;
  discountPercent: number;
}

/**
 * Compute consistent MRP, selling price, and rounded discount % for a record + variant.
 * Keeping both deltas on the variant guarantees MRP always stays above selling price.
 */
export function getVariantPricing(
  record: VinylRecord,
  variantId: VariantId
): VariantPricing {
  const option =
    VARIANT_OPTIONS.find((item) => item.id === variantId) ?? VARIANT_OPTIONS[0];
  const unitPrice = Math.round(record.basePrice + option.priceDelta);
  const unitMrp = Math.round(record.baseMrp + option.mrpDelta);
  const discountPercent =
    unitMrp > 0 ? Math.round(((unitMrp - unitPrice) / unitMrp) * 100) : 0;

  return {
    variantId: option.id,
    variantLabel: option.label,
    unitPrice,
    unitMrp,
    discountPercent,
  };
}

export interface BagLineInput {
  recordId: string;
  variant: VariantId;
  quantity: number;
}

export interface ResolvedBagItem extends BagLineInput {
  record: VinylRecord;
  pricing: VariantPricing;
  linePrice: number;
  lineMrp: number;
}

export function resolveBagItems(
  items: BagLineInput[],
  catalog: VinylRecord[]
): ResolvedBagItem[] {
  const recordMap = new Map(catalog.map((record) => [record.id, record]));
  const resolved: ResolvedBagItem[] = [];

  for (const item of items) {
    const record = recordMap.get(item.recordId);
    if (!record || item.quantity <= 0) continue;
    const pricing = getVariantPricing(record, item.variant);
    resolved.push({
      ...item,
      record,
      pricing,
      linePrice: pricing.unitPrice * item.quantity,
      lineMrp: pricing.unitMrp * item.quantity,
    });
  }

  return resolved;
}

/** Coupon expiry is inclusive of the full local calendar date in expiresAt. */
export function isCouponExpired(
  coupon: Coupon,
  now: Date = new Date()
): boolean {
  const [year, month, day] = coupon.expiresAt.split('-').map(Number);
  if (!year || !month || !day) return true;
  const expiryEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
  return now.getTime() > expiryEnd.getTime();
}

export function calculateCouponDiscount(
  coupon: Coupon,
  bagSubtotal: number
): number {
  if (bagSubtotal <= 0) return 0;
  const raw =
    coupon.type === 'flat'
      ? coupon.value
      : Math.round((bagSubtotal * coupon.value) / 100);
  const capped =
    coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.min(Math.round(capped), bagSubtotal);
}

export interface CouponEvaluation {
  eligible: boolean;
  reason?: string;
  discountAmount: number;
}

/**
 * Evaluate coupon eligibility strictly against bagSubtotal
 * (post-product-discount, before delivery fee).
 */
export function evaluateCoupon(
  coupon: Coupon,
  bagSubtotal: number,
  now: Date = new Date()
): CouponEvaluation {
  if (isCouponExpired(coupon, now)) {
    return {
      eligible: false,
      reason: `Expired on ${coupon.expiresAt}`,
      discountAmount: 0,
    };
  }

  if (bagSubtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - bagSubtotal;
    return {
      eligible: false,
      reason: `Add ${formatINR(shortfall)} more to unlock`,
      discountAmount: 0,
    };
  }

  return {
    eligible: true,
    discountAmount: calculateCouponDiscount(coupon, bagSubtotal),
  };
}

export interface PriceBreakdown {
  totalMrp: number;
  productDiscount: number;
  bagSubtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
  totalSavings: number;
  amountForFreeDelivery: number;
  appliedCoupon: Coupon | null;
}

/**
 * Single source of truth for every rupee total across all 5 screens.
 * Delivery threshold and coupon minimums both use bagSubtotal so applying
 * a coupon never triggers an unexpected ₹49 delivery charge.
 */
export function calculateBreakdown(
  items: BagLineInput[],
  catalog: VinylRecord[],
  appliedCouponCode: string | null,
  coupons: Coupon[],
  now: Date = new Date()
): PriceBreakdown {
  const resolved = resolveBagItems(items, catalog);
  const totalMrp = resolved.reduce((sum, item) => sum + item.lineMrp, 0);
  const bagSubtotal = resolved.reduce((sum, item) => sum + item.linePrice, 0);
  const productDiscount = Math.max(0, totalMrp - bagSubtotal);

  const matchedCoupon = appliedCouponCode
    ? coupons.find(
        (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase()
      ) ?? null
    : null;

  const evaluation =
    matchedCoupon && bagSubtotal > 0
      ? evaluateCoupon(matchedCoupon, bagSubtotal, now)
      : null;

  const appliedCoupon =
    matchedCoupon && evaluation?.eligible ? matchedCoupon : null;
  const couponDiscount =
    appliedCoupon && evaluation ? evaluation.discountAmount : 0;

  const deliveryFee =
    bagSubtotal === 0 || bagSubtotal > FREE_DELIVERY_ABOVE
      ? 0
      : STANDARD_DELIVERY_FEE;

  const payable = Math.max(0, bagSubtotal - couponDiscount) + deliveryFee;
  const totalSavings = productDiscount + couponDiscount;
  const amountForFreeDelivery =
    bagSubtotal > 0 && bagSubtotal <= FREE_DELIVERY_ABOVE
      ? FREE_DELIVERY_ABOVE + 1 - bagSubtotal
      : 0;

  return {
    totalMrp,
    productDiscount,
    bagSubtotal,
    couponDiscount,
    deliveryFee,
    payable,
    totalSavings,
    amountForFreeDelivery,
    appliedCoupon,
  };
}

/** Cash on Delivery is only available when final payable is strictly under ₹5,000. */
export function isCodAllowed(payable: number): boolean {
  return payable > 0 && payable < COD_MAX_PAYABLE;
}

/**
 * Re-validates an applied coupon after bag items change.
 * Returns the updated coupon code and a user-facing notice if dropped below minimum.
 */
export function reconcileCouponWithBag(
  items: BagLineInput[],
  catalog: VinylRecord[],
  appliedCouponCode: string | null,
  coupons: Coupon[],
  now: Date = new Date()
): { nextCouponCode: string | null; removalNotice: string | null } {
  if (!appliedCouponCode) {
    return { nextCouponCode: null, removalNotice: null };
  }

  const resolved = resolveBagItems(items, catalog);
  const bagSubtotal = resolved.reduce((sum, item) => sum + item.linePrice, 0);

  if (bagSubtotal === 0) {
    return { nextCouponCode: null, removalNotice: null };
  }

  const coupon = coupons.find(
    (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase()
  );
  if (!coupon) {
    return { nextCouponCode: null, removalNotice: null };
  }

  const evaluation = evaluateCoupon(coupon, bagSubtotal, now);
  if (!evaluation.eligible) {
    return {
      nextCouponCode: null,
      removalNotice: `Coupon ${coupon.code} removed because your bag subtotal dropped below ${formatINR(coupon.minOrder)}.`,
    };
  }

  return { nextCouponCode: coupon.code, removalNotice: null };
}
