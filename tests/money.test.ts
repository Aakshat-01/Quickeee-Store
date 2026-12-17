import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/data/catalog';
import { COUPONS } from '../src/data/coupons';
import { cartReducer, type CartState } from '../src/store/cartStore';
import {
  calculateBreakdown,
  detectCardNetwork,
  evaluateCoupon,
  formatCardNumberGroups,
  formatINR,
  getVariantPricing,
  isCodAllowed,
  validateExpiry,
  validateUpiId,
} from '../src/store/money';

const TEST_NOW = new Date('2026-12-17T12:00:00');

describe('money & breakdown calculations', () => {
  it('formats Indian currency without decimal paise', () => {
    expect(formatINR(1299)).toBe('₹1,299');
    expect(formatINR(12499)).toBe('₹12,499');
    expect(formatINR(0)).toBe('₹0');
  });

  it('applies ₹49 delivery fee at or below ₹999 and free delivery above ₹999', () => {
    // Late Train to Dadar Standard LP is ₹999 (MRP ₹1,299)
    const at999 = calculateBreakdown(
      [{ recordId: 'late-train-dadar', variant: 'standard', quantity: 1 }],
      CATALOG,
      null,
      COUPONS,
      TEST_NOW
    );
    expect(at999.bagSubtotal).toBe(999);
    expect(at999.deliveryFee).toBe(49);
    expect(at999.amountForFreeDelivery).toBe(1);
    expect(at999.payable).toBe(1048);

    // Switching the same ₹999 record to 180g Heavyweight (+₹300) exceeds ₹999
    const above999 = calculateBreakdown(
      [{ recordId: 'late-train-dadar', variant: 'heavyweight', quantity: 1 }],
      CATALOG,
      null,
      COUPONS,
      TEST_NOW
    );
    expect(above999.bagSubtotal).toBe(1299);
    expect(above999.deliveryFee).toBe(0);
    expect(above999.amountForFreeDelivery).toBe(0);
    expect(above999.payable).toBe(1299);
  });

  it('caps percentage coupon discounts at maxDiscount', () => {
    // Midnight Raga in C Minor Standard LP is ₹2,999; 15% = ₹450 -> capped at ₹300 (WAX15)
    const capped = calculateBreakdown(
      [{ recordId: 'midnight-raga-c-minor', variant: 'standard', quantity: 1 }],
      CATALOG,
      'WAX15',
      COUPONS,
      TEST_NOW
    );
    expect(capped.bagSubtotal).toBe(2999);
    expect(capped.couponDiscount).toBe(300);
    expect(capped.deliveryFee).toBe(0);
    expect(capped.payable).toBe(2699);
    expect(capped.totalSavings).toBe(1000 + 300);
  });

  it('auto-removes applied coupon with notice when bag subtotal drops below minimum', () => {
    // 2x Late Train to Dadar = ₹1,998 (>= ₹1,499 min for GROOVE200)
    const initialState: CartState = {
      screen: 'bag',
      items: [{ recordId: 'late-train-dadar', variant: 'standard', quantity: 2 }],
      appliedCouponCode: 'GROOVE200',
      couponRemovedNotice: null,
    };

    const nextState = cartReducer(initialState, {
      type: 'UPDATE_QUANTITY',
      recordId: 'late-train-dadar',
      variant: 'standard',
      quantity: 1,
    });

    expect(nextState.items[0].quantity).toBe(1);
    expect(nextState.appliedCouponCode).toBeNull();
    expect(nextState.couponRemovedNotice).toContain('GROOVE200');
    expect(nextState.couponRemovedNotice).toContain('₹1,499');
  });

  it('merges duplicate line items when changing variant in the bag', () => {
    const initialState: CartState = {
      screen: 'bag',
      items: [
        { recordId: 'monsoon-nocturne', variant: 'standard', quantity: 1 },
        { recordId: 'monsoon-nocturne', variant: 'heavyweight', quantity: 2 },
      ],
      appliedCouponCode: null,
      couponRemovedNotice: null,
    };

    const merged = cartReducer(initialState, {
      type: 'CHANGE_VARIANT',
      recordId: 'monsoon-nocturne',
      oldVariant: 'standard',
      newVariant: 'heavyweight',
    });

    expect(merged.items).toHaveLength(1);
    expect(merged.items[0]).toEqual({
      recordId: 'monsoon-nocturne',
      variant: 'heavyweight',
      quantity: 3,
    });
  });

  it('enforces COD strictly under ₹5,000', () => {
    expect(isCodAllowed(0)).toBe(false);
    expect(isCodAllowed(4999)).toBe(true);
    expect(isCodAllowed(5000)).toBe(false);

    // ₹2,499 + ₹2,500 = ₹4,999 -> COD allowed
    const underCap = calculateBreakdown(
      [
        { recordId: 'velvet-horn-sessions', variant: 'standard', quantity: 1 },
        { recordId: 'feedback-cathedral', variant: 'standard', quantity: 1 },
      ],
      CATALOG,
      null,
      COUPONS,
      TEST_NOW
    );
    expect(underCap.payable).toBe(4999);
    expect(isCodAllowed(underCap.payable)).toBe(true);

    // Switching one to 180g Heavyweight (+₹300) -> ₹5,299 -> COD disallowed
    const overCap = calculateBreakdown(
      [
        { recordId: 'velvet-horn-sessions', variant: 'heavyweight', quantity: 1 },
        { recordId: 'feedback-cathedral', variant: 'standard', quantity: 1 },
      ],
      CATALOG,
      null,
      COUPONS,
      TEST_NOW
    );
    expect(overCap.payable).toBe(5299);
    expect(isCodAllowed(overCap.payable)).toBe(false);
  });

  it('keeps variant MRP, selling price, and discount % consistent', () => {
    const record = CATALOG[0];
    const standard = getVariantPricing(record, 'standard');
    const coloured = getVariantPricing(record, 'coloured');

    expect(coloured.unitPrice).toBe(standard.unitPrice + 500);
    expect(coloured.unitMrp).toBe(standard.unitMrp + 600);
    expect(coloured.discountPercent).toBe(
      Math.round(
        ((coloured.unitMrp - coloured.unitPrice) / coloured.unitMrp) * 100
      )
    );
  });

  it('judges coupon minimum strictly on bagSubtotal before delivery fee and rejects expired codes', () => {
    // Boom Bap Express Standard LP = ₹799 (meets VINYL100 minOrder 799)
    // Solaris Dub Standard LP = ₹899, while Boom Bap Express = ₹799
    // Let's test a coupon with minOrder 1200 (WAX15) when bagSubtotal is ₹999 + ₹49 delivery = ₹1,048 payable:
    const wax15 = COUPONS.find((c) => c.code === 'WAX15')!;
    const belowMin = evaluateCoupon(wax15, 999, TEST_NOW);
    expect(belowMin.eligible).toBe(false);
    expect(belowMin.reason).toBe('Add ₹201 more to unlock');

    // Expired coupon MONSOON25 is ineligible even when subtotal exceeds its ₹999 minimum
    const expired = COUPONS.find((c) => c.code === 'MONSOON25')!;
    const expiredEval = evaluateCoupon(expired, 2000, TEST_NOW);
    expect(expiredEval.eligible).toBe(false);
    expect(expiredEval.reason).toContain('Expired');

    const withExpired = calculateBreakdown(
      [{ recordId: 'midnight-raga-c-minor', variant: 'standard', quantity: 1 }],
      CATALOG,
      'MONSOON25',
      COUPONS,
      TEST_NOW
    );
    expect(withExpired.appliedCoupon).toBeNull();
    expect(withExpired.couponDiscount).toBe(0);
  });

  it('allows only one active coupon at a time and returns to bag when applied', () => {
    const initialState: CartState = {
      screen: 'coupons',
      items: [{ recordId: 'midnight-raga-c-minor', variant: 'standard', quantity: 1 }],
      appliedCouponCode: 'VINYL100',
      couponRemovedNotice: null,
    };

    const nextState = cartReducer(initialState, {
      type: 'APPLY_COUPON',
      code: 'WAX15',
    });

    expect(nextState.appliedCouponCode).toBe('WAX15');
    expect(nextState.screen).toBe('bag');
  });

  it('validates UPI, card network detection, 4-digit grouping, and non-past expiry', () => {
    expect(validateUpiId('aakshat@okaxis')).toBe(true);
    expect(validateUpiId('fail@upi')).toBe(true);
    expect(validateUpiId('bad-upi')).toBe(false);
    expect(validateUpiId('a@b')).toBe(false);

    expect(formatCardNumberGroups('4111222233334444')).toBe(
      '4111 2222 3333 4444'
    );
    expect(detectCardNetwork('4111 2222')).toBe('Visa');
    expect(detectCardNetwork('5412 3456')).toBe('Mastercard');
    expect(detectCardNetwork('6521 5600')).toBe('RuPay');
    expect(detectCardNetwork('3714 4963')).toBeNull();

    // TEST_NOW is 2026-12-17 (December 2026)
    expect(validateExpiry('11/26', TEST_NOW)).toBe(false);
    expect(validateExpiry('12/26', TEST_NOW)).toBe(true);
    expect(validateExpiry('01/27', TEST_NOW)).toBe(true);
    expect(validateExpiry('13/27', TEST_NOW)).toBe(false);
  });

  it('clears bag items, applied coupon, and returns to listing on RESET_AFTER_ORDER', () => {
    const initialState: CartState = {
      screen: 'success',
      items: [{ recordId: 'monsoon-nocturne', variant: 'standard', quantity: 2 }],
      appliedCouponCode: 'GROOVE200',
      couponRemovedNotice: null,
    };

    const resetState = cartReducer(initialState, { type: 'RESET_AFTER_ORDER' });
    expect(resetState.items).toEqual([]);
    expect(resetState.appliedCouponCode).toBeNull();
    expect(resetState.couponRemovedNotice).toBeNull();
    expect(resetState.screen).toBe('listing');
  });
});
