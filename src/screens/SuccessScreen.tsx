import { useEffect } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CreditCard,
  Disc3,
  MapPin,
  PackageCheck,
} from 'lucide-react';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { useCart } from '../store/cartStore';
import { formatINR } from '../store/money';

function formatOrderDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

function formatDeliveryDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function SuccessScreen() {
  const { lastOrder, finishShopping, navigate } = useCart();

  useEffect(() => {
    if (!lastOrder) {
      navigate('listing');
    }
  }, [lastOrder, navigate]);

  if (!lastOrder) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0px_#141210] sm:p-8">
        <div className="flex flex-col items-start gap-5 border-b-2 border-ink pb-6 sm:flex-row sm:items-center">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <Disc3
              className="animate-vinyl-spin h-20 w-20 text-ink"
              aria-hidden="true"
            />
            <span className="animate-pop-check absolute -right-1 -bottom-1 flex h-9 w-9 items-center justify-center border-2 border-ink bg-accent text-paper">
              <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Order Confirmed
            </p>
            <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
              Your Vinyl Is Queued for Dispatch
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Thank you for shopping at GROOVE VAULT. Your mocked order receipt is ready below.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-b-2 border-ink pb-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-ink/30 bg-cream p-3.5">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Order ID
            </dt>
            <dd className="mt-1 font-mono text-base font-bold text-ink">
              {lastOrder.orderId}
            </dd>
          </div>

          <div className="border border-ink/30 bg-cream p-3.5">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Amount Paid
            </dt>
            <dd className="mt-1 font-mono text-base font-bold tabular-nums text-ink">
              {formatINR(lastOrder.breakdown.payable)}
            </dd>
          </div>

          <div className="border border-ink/30 bg-cream p-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Payment Method</span>
            </dt>
            <dd className="mt-1 font-mono text-xs font-bold text-ink">
              {lastOrder.paymentLabel}
            </dd>
          </div>

          <div className="border border-ink/30 bg-cream p-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Order Date &amp; Time</span>
            </dt>
            <dd className="mt-1 font-mono text-xs font-bold text-ink">
              {formatOrderDateTime(lastOrder.placedAtIso)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="border-2 border-ink bg-cream p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              <PackageCheck
                className="h-4 w-4 text-accent"
                aria-hidden="true"
              />
              <span>Estimated Delivery</span>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold uppercase text-ink">
              {formatDeliveryDate(lastOrder.estimatedDeliveryIso)}
            </p>
            <p className="mt-0.5 font-mono text-xs text-ink-muted">
              4-day insured vinyl sleeve shipping
            </p>
          </div>

          <div className="border-2 border-ink bg-cream p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Delivering To</span>
            </div>
            <p className="mt-2 font-mono text-xs font-bold text-ink">
              {lastOrder.address.name} ({lastOrder.address.tag})
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {lastOrder.address.line1}, {lastOrder.address.city},{' '}
              {lastOrder.address.state} - {lastOrder.address.pincode}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border-2 border-ink bg-cream p-4 lg:col-span-7">
            <h2 className="border-b border-ink/20 pb-2.5 font-display text-2xl font-extrabold uppercase tracking-tight">
              Item Summary ({lastOrder.items.length}{' '}
              {lastOrder.items.length === 1 ? 'Line' : 'Lines'})
            </h2>
            <ul className="mt-3 divide-y divide-ink/15">
              {lastOrder.items.map((item) => (
                <li
                  key={`${item.recordId}-${item.variant}`}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-bold uppercase text-ink">
                      {item.record.title}
                    </p>
                    <p className="font-mono text-xs text-ink-muted">
                      {item.record.artist} • {item.pricing.variantLabel} ×{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-ink">
                    {formatINR(item.linePrice)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <PriceBreakdown
              breakdown={lastOrder.breakdown}
              title="Receipt Totals"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={finishShopping}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border-2 border-ink bg-accent px-6 font-mono text-sm font-semibold uppercase tracking-wider text-paper shadow-[4px_4px_0px_#141210] transition-colors hover:bg-accent-dark sm:w-auto"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
