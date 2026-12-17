import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Disc,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  VARIANT_OPTIONS,
  type VariantId,
  type VinylRecord,
} from '../data/catalog';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { useCart } from '../store/cartStore';
import { formatINR } from '../store/money';

function BagThumbnail({ record }: { record: VinylRecord }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-ink text-accent">
        <Disc className="h-8 w-8" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={record.imageUrl}
      alt={record.title}
      onError={() => setHasError(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function BagScreen() {
  const {
    resolvedItems,
    totalItemsCount,
    breakdown,
    couponRemovedNotice,
    navigate,
    updateQuantity,
    removeItem,
    changeVariant,
    removeCoupon,
    dismissCouponNotice,
  } = useCart();

  const [mergeNotice, setMergeNotice] = useState<string | null>(null);

  const handleVariantChange = (
    recordId: string,
    recordTitle: string,
    oldVariant: VariantId,
    newVariant: VariantId
  ) => {
    if (oldVariant === newVariant) return;
    const targetExists = resolvedItems.some(
      (item) => item.recordId === recordId && item.variant === newVariant
    );
    changeVariant(recordId, oldVariant, newVariant);
    if (targetExists) {
      const targetLabel =
        VARIANT_OPTIONS.find((v) => v.id === newVariant)?.label ?? newVariant;
      setMergeNotice(
        `Combined ${recordTitle} (${targetLabel}) lines into one entry.`
      );
    } else {
      setMergeNotice(null);
    }
  };

  if (resolvedItems.length === 0) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="border-2 border-ink bg-paper p-8 text-center shadow-[4px_4px_0px_#141210]">
          <ShoppingBag
            className="mx-auto h-10 w-10 text-accent"
            aria-hidden="true"
          />
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight">
            Your Vault Bag Is Empty
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            No vinyl pressings queued yet. Browse the catalog to add a Standard LP, 180g Heavyweight, or Coloured Vinyl edition.
          </p>
          <button
            type="button"
            onClick={() => navigate('listing')}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-ink bg-accent px-6 font-mono text-xs font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] hover:bg-accent-dark"
          >
            <span>Explore Records</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  const freeDeliveryProgress =
    breakdown.bagSubtotal > 999
      ? 100
      : Math.min(100, Math.round((breakdown.bagSubtotal / 1000) * 100));

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <div className="border-b-2 border-ink pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          Review Your Crates
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Shopping Bag
          </h1>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            {totalItemsCount} {totalItemsCount === 1 ? 'Pressing' : 'Pressings'}
          </p>
        </div>
      </div>

      {couponRemovedNotice && (
        <div
          role="alert"
          className="mt-4 flex items-start justify-between gap-3 border-2 border-ink bg-paper px-4 py-3 shadow-[3px_3px_0px_#FF4D00]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <p className="font-mono text-xs font-medium text-ink">
              {couponRemovedNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissCouponNotice}
            aria-label="Dismiss coupon notice"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-ink/30 text-ink hover:bg-cream"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {mergeNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-3 border-2 border-ink bg-cream-dark px-4 py-2.5"
        >
          <p className="font-mono text-xs text-ink">{mergeNotice}</p>
          <button
            type="button"
            onClick={() => setMergeNotice(null)}
            aria-label="Dismiss merge notice"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="border-2 border-ink bg-paper p-4">
            <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              <Truck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {breakdown.amountForFreeDelivery > 0 ? (
                <span>
                  Add {formatINR(breakdown.amountForFreeDelivery)} more for free
                  delivery
                </span>
              ) : (
                <span className="text-success">
                  Free delivery unlocked on this order
                </span>
              )}
            </div>
            <div
              className="mt-2.5 h-2 w-full border border-ink bg-cream"
              aria-hidden="true"
            >
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>

          <ul className="space-y-4">
            {resolvedItems.map((item) => {
              const selectId = `variant-${item.recordId}-${item.variant}`;
              return (
                <li
                  key={`${item.recordId}-${item.variant}`}
                  className="border-2 border-ink bg-paper p-4"
                >
                  <div className="flex gap-4">
                    <div className="h-24 w-24 shrink-0 overflow-hidden border-2 border-ink bg-cream-dark sm:h-28 sm:w-28">
                      <BagThumbnail record={item.record} />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                            {item.record.label}
                          </p>
                          <h2 className="font-display text-2xl font-bold uppercase leading-tight text-ink">
                            {item.record.title}
                          </h2>
                          <p className="text-xs text-ink-muted">
                            {item.record.artist}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.recordId, item.variant)}
                          aria-label={`Remove ${item.record.title} (${item.pricing.variantLabel})`}
                          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-ink/30 text-ink-muted hover:border-ink hover:bg-cream hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={selectId}
                            className="font-mono text-[11px] font-semibold uppercase text-ink-muted"
                          >
                            Format
                          </label>
                          <select
                            id={selectId}
                            value={item.variant}
                            onChange={(event) =>
                              handleVariantChange(
                                item.recordId,
                                item.record.title,
                                item.variant,
                                event.target.value as VariantId
                              )
                            }
                            className="min-h-[44px] border-2 border-ink bg-cream px-2.5 font-mono text-xs font-medium text-ink"
                          >
                            {VARIANT_OPTIONS.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div
                          className="inline-flex items-center border-2 border-ink bg-cream"
                          role="group"
                          aria-label={`Quantity for ${item.record.title}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.recordId,
                                item.variant,
                                item.quantity - 1
                              )
                            }
                            aria-label={`Decrease quantity of ${item.record.title}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-ink hover:bg-cream-dark"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="min-w-[32px] text-center font-mono text-sm font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.recordId,
                                item.variant,
                                item.quantity + 1
                              )
                            }
                            disabled={item.quantity >= 10}
                            aria-label={`Increase quantity of ${item.record.title}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-ink hover:bg-cream-dark disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-ink/15 pt-2.5 font-mono tabular-nums">
                        <span className="text-xs text-ink-muted">
                          {formatINR(item.pricing.unitPrice)} each (
                          {item.pricing.discountPercent}% OFF)
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-ink">
                            {formatINR(item.linePrice)}
                          </span>
                          <span className="text-xs text-ink-muted line-through">
                            {formatINR(item.lineMrp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="border-2 border-ink bg-paper p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <Tag
                  className="h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  {breakdown.appliedCoupon ? (
                    <>
                      <p className="font-mono text-xs font-bold uppercase text-ink">
                        Applied: {breakdown.appliedCoupon.code}
                      </p>
                      <p className="truncate text-xs text-success">
                        Saving {formatINR(breakdown.couponDiscount)} on this
                        bag
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-mono text-xs font-bold uppercase text-ink">
                        Have a Coupon Code?
                      </p>
                      <p className="text-xs text-ink-muted">
                        View available offers or enter a code
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {breakdown.appliedCoupon && (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="min-h-[44px] border border-ink px-3 font-mono text-xs font-semibold uppercase text-danger hover:bg-cream"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('coupons')}
                  className="min-h-[44px] border-2 border-ink bg-cream px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
                >
                  {breakdown.appliedCoupon ? 'Change' : 'Coupons'}
                </button>
              </div>
            </div>
          </div>

          <PriceBreakdown breakdown={breakdown} />

          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 border-2 border-ink bg-accent px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-paper shadow-[4px_4px_0px_#141210] transition-colors hover:bg-accent-dark"
          >
            <span>Proceed to Checkout — {formatINR(breakdown.payable)}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </section>
  );
}
