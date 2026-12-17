import { Sparkles } from 'lucide-react';
import { formatINR, type PriceBreakdown as BreakdownData } from '../store/money';

interface PriceBreakdownProps {
  breakdown: BreakdownData;
  title?: string;
}

export function PriceBreakdown({
  breakdown,
  title = 'Price Breakdown',
}: PriceBreakdownProps) {
  return (
    <div className="border-2 border-ink bg-paper p-5 shadow-[4px_4px_0px_#141210]">
      <h2 className="border-b-2 border-ink pb-3 font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
        {title}
      </h2>

      <dl className="mt-4 space-y-2.5 font-mono text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">Total MRP</dt>
          <dd className="tabular-nums text-ink">
            {formatINR(breakdown.totalMrp)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">Catalog Discount</dt>
          <dd className="tabular-nums font-medium text-success">
            -{formatINR(breakdown.productDiscount)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">
            Coupon Discount
            {breakdown.appliedCoupon && (
              <span className="ml-1.5 border border-ink bg-cream px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink">
                {breakdown.appliedCoupon.code}
              </span>
            )}
          </dt>
          <dd
            className={`tabular-nums font-medium ${
              breakdown.couponDiscount > 0 ? 'text-success' : 'text-ink-muted'
            }`}
          >
            {breakdown.couponDiscount > 0
              ? `-${formatINR(breakdown.couponDiscount)}`
              : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">Delivery Fee</dt>
          <dd className="tabular-nums font-semibold">
            {breakdown.deliveryFee === 0 && breakdown.bagSubtotal > 0 ? (
              <span className="text-success">FREE</span>
            ) : (
              <span className="text-ink">{formatINR(breakdown.deliveryFee)}</span>
            )}
          </dd>
        </div>

        <div className="border-t-2 border-ink pt-3 flex items-baseline justify-between gap-2">
          <dt className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
            Payable Total
          </dt>
          <dd className="text-xl font-bold tabular-nums text-ink">
            {formatINR(breakdown.payable)}
          </dd>
        </div>
      </dl>

      {breakdown.totalSavings > 0 && (
        <div className="mt-4 flex items-center gap-2 border-2 border-ink bg-cream px-3 py-2.5">
          <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <p className="font-mono text-xs font-semibold text-ink">
            You save{' '}
            <span className="text-accent tabular-nums">
              {formatINR(breakdown.totalSavings)}
            </span>{' '}
            on this order
          </p>
        </div>
      )}
    </div>
  );
}
