import { Footer } from './components/Footer';
import { CATALOG } from './data/catalog';
import { COUPONS } from './data/coupons';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <header className="border-b-2 border-ink bg-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="font-display text-3xl font-extrabold tracking-tight uppercase">
            GROOVE <span className="text-accent">VAULT</span>
          </span>
          <span className="border border-ink bg-paper px-2.5 py-1 font-mono text-xs uppercase">
            {CATALOG.length} Pressings • {COUPONS.length} Offers Loaded
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <div className="border-2 border-ink bg-paper p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            Group 1 Scaffold Ready
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Editorial Vinyl Storefront Foundation
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-muted">
            Design tokens, typography, persistent footer, 14-record catalog, and 6-coupon dataset are wired and compiling cleanly.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
