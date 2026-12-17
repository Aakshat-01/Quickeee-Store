import type { VariantId, VinylRecord } from '../data/catalog';
import { VARIANT_OPTIONS } from '../data/catalog';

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
