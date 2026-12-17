import { Disc3 } from 'lucide-react';

/**
 * Persistent footer rendered across all 5 screens.
 * Required by assignment brief & Constitution Principle VI — never remove.
 */
export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-ink bg-cream-dark">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase text-ink-muted">
          <Disc3 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>GROOVE VAULT • ANALOG PRESSINGS</span>
        </div>
        <p className="font-mono text-sm font-medium text-ink">
          Made with ❤️ by Aakshat Gupta
        </p>
      </div>
    </footer>
  );
}
