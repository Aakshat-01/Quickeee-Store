import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { BagScreen } from './screens/BagScreen';
import { CouponsScreen } from './screens/CouponsScreen';
import { ListingScreen } from './screens/ListingScreen';
import { CartProvider, useCart } from './store/cartStore';

function StorefrontShell() {
  const { screen, navigate } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Header />

      <main className="flex-1">
        {screen === 'listing' ? (
          <ListingScreen />
        ) : screen === 'bag' ? (
          <BagScreen />
        ) : screen === 'coupons' ? (
          <CouponsScreen />
        ) : (
          <section className="mx-auto max-w-2xl px-4 py-12">
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0px_#141210]">
              <h1 className="font-display text-3xl font-extrabold uppercase">
                Return to Your Bag
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                Review your selected pressings or apply an offer before checkout.
              </p>
              <button
                type="button"
                onClick={() => navigate('bag')}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center border-2 border-ink bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] hover:bg-accent-dark"
              >
                Back to Bag
              </button>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <StorefrontShell />
    </CartProvider>
  );
}
