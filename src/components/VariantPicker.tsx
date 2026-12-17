import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  VARIANT_OPTIONS,
  type VariantId,
  type VinylRecord,
} from '../data/catalog';
import { formatINR, getVariantPricing } from '../store/money';

interface VariantPickerProps {
  record: VinylRecord;
  onConfirm: (variantId: VariantId) => void;
  onClose: () => void;
}

export function VariantPicker({
  record,
  onConfirm,
  onClose,
}: VariantPickerProps) {
  const [selectedVariant, setSelectedVariant] = useState<VariantId>('standard');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const activePricing = getVariantPricing(record, selectedVariant);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg border-t-2 border-ink bg-paper p-5 shadow-[0_-6px_0px_#141210] md:border-2 md:shadow-[6px_6px_0px_#141210]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink pb-4">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Choose Pressing Format
            </p>
            <h2
              id="variant-picker-title"
              className="mt-1 truncate font-display text-2xl font-extrabold uppercase tracking-tight text-ink"
            >
              {record.title}
            </h2>
            <p className="truncate font-mono text-xs text-ink-muted">
              {record.artist} • {record.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close format selector"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-2 border-ink bg-cream text-ink hover:bg-cream-dark"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          className="mt-4 space-y-2.5"
          role="radiogroup"
          aria-label="Pressing format variants"
        >
          {VARIANT_OPTIONS.map((option) => {
            const pricing = getVariantPricing(record, option.id);
            const isSelected = selectedVariant === option.id;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedVariant(option.id)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-3 border-2 px-3.5 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-ink bg-cream shadow-[3px_3px_0px_#FF4D00]'
                    : 'border-ink/30 bg-paper hover:border-ink'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      isSelected ? 'border-accent bg-paper' : 'border-ink bg-paper'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-semibold text-ink">
                      {option.label}
                    </p>
                    <p className="text-xs text-ink-muted">{option.shortNote}</p>
                  </div>
                </div>

                <div className="shrink-0 text-right font-mono tabular-nums">
                  <p className="text-sm font-semibold text-ink">
                    {formatINR(pricing.unitPrice)}
                  </p>
                  <p className="text-xs text-ink-muted">
                    <span className="line-through">
                      {formatINR(pricing.unitMrp)}
                    </span>{' '}
                    <span className="font-semibold text-accent">
                      {pricing.discountPercent}% OFF
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onConfirm(selectedVariant)}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center border-2 border-ink bg-accent px-4 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] transition-colors hover:bg-accent-dark"
        >
          Add to Bag — {formatINR(activePricing.unitPrice)}
        </button>
      </div>
    </div>
  );
}
