import { ArrowLeft, Disc3, ShoppingBag } from 'lucide-react';
import { useCart, type Screen } from '../store/cartStore';

const BACK_TARGET: Partial<Record<Screen, { target: Screen; label: string }>> = {
  bag: { target: 'listing', label: 'Back to Catalog' },
  coupons: { target: 'bag', label: 'Back to Bag' },
  checkout: { target: 'bag', label: 'Back to Bag' },
};

export function Header() {
  const { screen, totalItemsCount, navigate } = useCart();
  const backInfo = BACK_TARGET[screen];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {backInfo && (
            <button
              type="button"
              onClick={() => navigate(backInfo.target)}
              aria-label={backInfo.label}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border-2 border-ink bg-paper px-2.5 font-mono text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:bg-cream-dark"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{backInfo.label}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('listing')}
            className="inline-flex min-h-[44px] items-center gap-2 text-left"
          >
            <Disc3
              className="h-6 w-6 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
              GROOVE <span className="text-accent">VAULT</span>
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('bag')}
          aria-label={`Open bag with ${totalItemsCount} ${
            totalItemsCount === 1 ? 'item' : 'items'
          }`}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border-2 border-ink bg-paper px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink shadow-[2px_2px_0px_#141210] transition-colors hover:bg-cream-dark"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Bag</span>
          <span className="inline-flex min-w-[24px] items-center justify-center border border-ink bg-accent px-1.5 py-0.5 text-xs font-semibold tabular-nums text-paper">
            {totalItemsCount}
          </span>
        </button>
      </div>
    </header>
  );
}
