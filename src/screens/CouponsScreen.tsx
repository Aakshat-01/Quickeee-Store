import { useMemo, useState, type FormEvent } from 'react';
import { Award, CheckCircle2, Lock, Tag, Ticket } from 'lucide-react';
import { COUPONS } from '../data/coupons';
import { useCart } from '../store/cartStore';
import { evaluateCoupon, formatINR } from '../store/money';

export function CouponsScreen() {
  const { breakdown, applyCoupon, removeCoupon, navigate } = useCart();
  const [manualCode, setManualCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { available, unavailable, bestCode } = useMemo(() => {
    const now = new Date();
    const availableList: Array<{
      coupon: (typeof COUPONS)[number];
      discountAmount: number;
    }> = [];
    const unavailableList: Array<{
      coupon: (typeof COUPONS)[number];
      reason: string;
    }> = [];

    for (const coupon of COUPONS) {
      const evaluation = evaluateCoupon(coupon, breakdown.bagSubtotal, now);
      if (evaluation.eligible) {
        availableList.push({
          coupon,
          discountAmount: evaluation.discountAmount,
        });
      } else {
        unavailableList.push({
          coupon,
          reason: evaluation.reason ?? 'Unavailable for current bag',
        });
      }
    }

    availableList.sort((a, b) => b.discountAmount - a.discountAmount);
    const topCode =
      availableList.length > 0 && availableList[0].discountAmount > 0
        ? availableList[0].coupon.code
        : null;

    return {
      available: availableList,
      unavailable: unavailableList,
      bestCode: topCode,
    };
  }, [breakdown.bagSubtotal]);

  const handleManualSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = applyCoupon(manualCode);
    if (!result.ok) {
      setErrorMessage(result.error);
    } else {
      setErrorMessage(null);
      setManualCode('');
    }
  };

  const handleApplyCard = (code: string) => {
    const result = applyCoupon(code);
    if (!result.ok) {
      setErrorMessage(result.error);
    } else {
      setErrorMessage(null);
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
      <div className="border-b-2 border-ink pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          Promotions &amp; Crate Offers
        </p>
        <div className="mt-1 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Coupons
          </h1>
          <p className="font-mono text-xs text-ink-muted">
            Bag subtotal: <strong className="text-ink">{formatINR(breakdown.bagSubtotal)}</strong> (after catalog discounts, before delivery)
          </p>
        </div>
      </div>

      {breakdown.bagSubtotal === 0 && (
        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-2 border-ink bg-paper p-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-ink">
            Your bag is empty. Add vinyl pressings first to unlock offers.
          </p>
          <button
            type="button"
            onClick={() => navigate('listing')}
            className="min-h-[44px] shrink-0 border-2 border-ink bg-accent px-4 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-accent-dark"
          >
            Browse Records
          </button>
        </div>
      )}

      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="mt-6 border-2 border-ink bg-paper p-4 shadow-[4px_4px_0px_#141210] sm:p-5"
      >
        <label
          htmlFor="coupon-code-input"
          className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
        >
          Enter Coupon Code
        </label>
        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
          <input
            id="coupon-code-input"
            type="text"
            value={manualCode}
            onChange={(event) => {
              setManualCode(event.target.value.toUpperCase());
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Enter coupon code"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={errorMessage ? 'true' : 'false'}
            aria-describedby={errorMessage ? 'coupon-code-error' : undefined}
            className="min-h-[44px] flex-1 border-2 border-ink bg-cream px-3.5 font-mono text-sm uppercase tracking-wider text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-muted"
          />
          <button
            type="submit"
            className="min-h-[44px] shrink-0 border-2 border-ink bg-ink px-6 font-mono text-xs font-semibold uppercase tracking-wider text-cream transition-colors hover:bg-accent hover:text-paper"
          >
            Apply Code
          </button>
        </div>

        {errorMessage && (
          <p
            id="coupon-code-error"
            role="alert"
            className="mt-2.5 font-mono text-xs font-medium text-danger"
          >
            {errorMessage}
          </p>
        )}
      </form>

      {breakdown.appliedCoupon && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-cream-dark px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-xs">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>
              Active coupon:{' '}
              <strong className="uppercase">
                {breakdown.appliedCoupon.code}
              </strong>{' '}
              (saving {formatINR(breakdown.couponDiscount)})
            </span>
          </div>
          <button
            type="button"
            onClick={removeCoupon}
            className="min-h-[44px] border border-ink bg-paper px-3 font-mono text-xs font-semibold uppercase text-danger hover:bg-cream"
          >
            Remove
          </button>
        </div>
      )}

      <div className="mt-8 space-y-8">
        <div>
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
              Available ({available.length})
            </h2>
          </div>

          {available.length === 0 ? (
            <div className="mt-3 border-2 border-dashed border-ink/40 bg-paper p-5 font-mono text-xs text-ink-muted">
              No coupons unlocked at your current subtotal of{' '}
              {formatINR(breakdown.bagSubtotal)}. Check the offers below to see
              how much more unlocks a discount.
            </div>
          ) : (
            <ul className="mt-3 space-y-3.5">
              {available.map(({ coupon, discountAmount }) => {
                const isBest = coupon.code === bestCode;
                const isActive = breakdown.appliedCoupon?.code === coupon.code;

                return (
                  <li
                    key={coupon.code}
                    className={`border-2 border-ink bg-paper p-4 transition-shadow ${
                      isBest ? 'shadow-[4px_4px_0px_#FF4D00]' : ''
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-cream px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
                            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                            {coupon.code}
                          </span>
                          <span className="border border-ink bg-success/10 px-2 py-0.5 font-mono text-xs font-semibold text-success tabular-nums">
                            Save {formatINR(discountAmount)}
                          </span>
                          {isBest && (
                            <span className="inline-flex items-center gap-1 border border-ink bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-paper">
                              <Award
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Best Offer
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 font-display text-2xl font-bold uppercase leading-tight text-ink">
                          {coupon.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">
                          {coupon.description}
                        </p>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                          Min. subtotal {formatINR(coupon.minOrder)} • Valid
                          until {coupon.expiresAt}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {isActive ? (
                          <button
                            type="button"
                            onClick={() => navigate('bag')}
                            className="min-h-[44px] w-full border-2 border-ink bg-ink px-5 font-mono text-xs font-semibold uppercase tracking-wider text-cream hover:bg-accent hover:text-paper sm:w-auto"
                          >
                            Applied • View Bag
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyCard(coupon.code)}
                            className="min-h-[44px] w-full border-2 border-ink bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-paper shadow-[2px_2px_0px_#141210] hover:bg-accent-dark sm:w-auto"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-ink-muted" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink-muted">
              Unavailable ({unavailable.length})
            </h2>
          </div>

          {unavailable.length === 0 ? (
            <p className="mt-3 font-mono text-xs text-ink-muted">
              All active promotions are unlocked for your bag.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {unavailable.map(({ coupon, reason }) => (
                <li
                  key={coupon.code}
                  className="border-2 border-ink/35 bg-cream-dark/60 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-ink/50 bg-paper px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">
                          {coupon.code}
                        </span>
                        <span className="font-mono text-xs font-semibold text-accent">
                          {reason}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold uppercase text-ink">
                        {coupon.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {coupon.description}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        Min. subtotal {formatINR(coupon.minOrder)} • Expiry{' '}
                        {coupon.expiresAt}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="min-h-[44px] shrink-0 cursor-not-allowed border-2 border-ink/30 bg-cream px-4 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Locked
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
