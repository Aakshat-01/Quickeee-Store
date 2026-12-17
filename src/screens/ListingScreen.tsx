import { useEffect, useMemo, useState } from 'react';
import { Disc, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  CATALOG,
  GENRE_CATEGORIES,
  VARIANT_OPTIONS,
  type GenreCategory,
  type VariantId,
  type VinylRecord,
} from '../data/catalog';
import { VariantPicker } from '../components/VariantPicker';
import { useCart } from '../store/cartStore';
import { formatINR, getVariantPricing } from '../store/money';

type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc';
type CategoryFilter = 'All' | GenreCategory;

function RecordCover({ record }: { record: VinylRecord }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-ink p-4 text-cream">
        <Disc className="h-14 w-14 text-accent" aria-hidden="true" />
        <span className="mt-2 text-center font-mono text-xs uppercase tracking-wider">
          {record.label}
        </span>
      </div>
    );
  }

  return (
    <img
      src={record.imageUrl}
      alt={`${record.title} by ${record.artist}`}
      loading="lazy"
      onError={() => setHasError(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function ListingScreen() {
  const { items, addItem, navigate } = useCart();
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [highDiscountOnly, setHighDiscountOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [activeRecord, setActiveRecord] = useState<VinylRecord | null>(null);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!addedNotice) return;
    const timer = window.setTimeout(() => setAddedNotice(null), 7000);
    return () => window.clearTimeout(timer);
  }, [addedNotice]);

  const bagCountByRecord = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.recordId, (map.get(item.recordId) ?? 0) + item.quantity);
    }
    return map;
  }, [items]);

  const visibleRecords = useMemo(() => {
    const filtered = CATALOG.filter((record) => {
      if (category !== 'All' && record.category !== category) return false;
      if (highDiscountOnly) {
        const pricing = getVariantPricing(record, 'standard');
        if (pricing.discountPercent < 25) return false;
      }
      return true;
    });

    if (sortBy === 'featured') return filtered;

    return [...filtered].sort((a, b) => {
      const priceA = getVariantPricing(a, 'standard');
      const priceB = getVariantPricing(b, 'standard');

      if (sortBy === 'price-asc') return priceA.unitPrice - priceB.unitPrice;
      if (sortBy === 'price-desc') return priceB.unitPrice - priceA.unitPrice;
      return priceB.discountPercent - priceA.discountPercent;
    });
  }, [category, highDiscountOnly, sortBy]);

  const clearFilters = () => {
    setCategory('All');
    setHighDiscountOnly(false);
    setSortBy('featured');
  };

  const handleConfirmVariant = (variantId: VariantId) => {
    if (!activeRecord) return;
    addItem(activeRecord.id, variantId);
    const variantLabel =
      VARIANT_OPTIONS.find((v) => v.id === variantId)?.label ?? 'Standard LP';
    setAddedNotice(`Added ${activeRecord.title} (${variantLabel}) to bag.`);
    setActiveRecord(null);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          Curated Wax Pressings • Free Delivery on Orders ₹1,000+
        </p>
        <div className="mt-1 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
            Crate Diggers Vault
          </h1>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            {visibleRecords.length} of {CATALOG.length} Records Shown
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4 border-b border-ink/20 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter records by genre"
        >
          {(['All', ...GENRE_CATEGORIES] as CategoryFilter[]).map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={active}
                className={`min-h-[44px] border-2 px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? 'border-ink bg-ink text-cream'
                    : 'border-ink bg-paper text-ink hover:bg-cream-dark'
                }`}
              >
                {item}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setHighDiscountOnly((prev) => !prev)}
            aria-pressed={highDiscountOnly}
            className={`min-h-[44px] border-2 px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
              highDiscountOnly
                ? 'border-ink bg-accent text-paper'
                : 'border-ink/40 bg-cream text-ink hover:border-ink'
            }`}
          >
            25%+ Off
          </button>
        </div>

        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <label
            htmlFor="catalog-sort"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Sort</span>
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOrder)}
            className="min-h-[44px] border-2 border-ink bg-paper px-3 font-mono text-xs font-medium uppercase tracking-wider text-ink"
          >
            <option value="featured">Featured Pressings</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount-desc">Discount: High to Low</option>
          </select>
        </div>
      </div>

      {addedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex flex-col items-start justify-between gap-3 border-2 border-ink bg-paper px-4 py-3 shadow-[3px_3px_0px_#FF4D00] sm:flex-row sm:items-center"
        >
          <p className="font-mono text-xs font-medium text-ink sm:text-sm">
            {addedNotice}
          </p>
          <button
            type="button"
            onClick={() => navigate('bag')}
            className="min-h-[44px] shrink-0 border-2 border-ink bg-ink px-4 font-mono text-xs font-semibold uppercase tracking-wider text-cream hover:bg-accent"
          >
            View Bag
          </button>
        </div>
      )}

      {isLoading ? (
        <div
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-label="Loading vinyl catalog"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse border-2 border-ink/20 bg-paper p-3.5"
            >
              <div className="aspect-square w-full bg-cream-dark" />
              <div className="mt-3 h-3 w-24 bg-cream-dark" />
              <div className="mt-2 h-6 w-4/5 bg-cream-dark" />
              <div className="mt-1.5 h-4 w-1/2 bg-cream-dark" />
              <div className="mt-4 h-11 w-full bg-cream-dark" />
            </div>
          ))}
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="mt-8 border-2 border-ink bg-paper p-8 text-center shadow-[4px_4px_0px_#141210]">
          <Disc
            className="mx-auto h-10 w-10 text-accent"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-3xl font-extrabold uppercase">
            No Pressings Match That Filter
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Nothing in the crates fits the current genre and discount combination. Clear your filters to inspect all {CATALOG.length} records.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-ink bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] hover:bg-accent-dark"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleRecords.map((record) => {
            const pricing = getVariantPricing(record, 'standard');
            const qtyInBag = bagCountByRecord.get(record.id) ?? 0;

            return (
              <article
                key={record.id}
                className="flex flex-col border-2 border-ink bg-paper transition-transform hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#141210]"
              >
                <div className="relative aspect-square w-full overflow-hidden border-b-2 border-ink bg-cream-dark">
                  <RecordCover record={record} />
                  <span className="absolute top-2.5 right-2.5 border border-ink bg-cream px-2 py-0.5 font-mono text-[11px] font-medium uppercase text-ink">
                    {record.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    {record.label} • {record.year}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold uppercase leading-tight text-ink">
                    {record.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {record.artist}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono tabular-nums">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-ink">
                          {formatINR(pricing.unitPrice)}
                        </span>
                        <span className="text-xs text-ink-muted line-through">
                          {formatINR(pricing.unitMrp)}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-accent">
                        {pricing.discountPercent}% OFF
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveRecord(record)}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-between border-2 border-ink bg-cream px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-cream"
                    >
                      <span>Add to Bag</span>
                      {qtyInBag > 0 && (
                        <span className="border border-current px-1.5 py-0.5 text-[11px] tabular-nums">
                          {qtyInBag} in bag
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeRecord && (
        <VariantPicker
          record={activeRecord}
          onConfirm={handleConfirmVariant}
          onClose={() => setActiveRecord(null)}
        />
      )}
    </section>
  );
}
