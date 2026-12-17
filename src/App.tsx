import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { BagScreen } from './screens/BagScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { CouponsScreen } from './screens/CouponsScreen';
import { ListingScreen } from './screens/ListingScreen';
import { CartProvider, useCart } from './store/cartStore';
import { formatINR } from './store/money';

function StorefrontShell() {
  const { screen, lastOrder, finishShopping } = useCart();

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
        ) : screen === 'checkout' ? (
          <CheckoutScreen />
        ) : (
          <section className="mx-auto max-w-2xl px-4 py-12">
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0px_#141210]">
              <p className="font-mono text-xs uppercase tracking-wider text-accent">
                Order Confirmed
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold uppercase">
                {lastOrder
                  ? `Thank You • ${lastOrder.orderId}`
                  : 'Order Placed'}
              </h1>
              {lastOrder && (
                <p className="mt-2 font-mono text-sm text-ink-muted">
                  Paid {formatINR(lastOrder.breakdown.payable)} via{' '}
                  {lastOrder.paymentLabel}
                </p>
              )}
              <button
                type="button"
                onClick={finishShopping}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center border-2 border-ink bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] hover:bg-accent-dark"
              >
                Continue Shopping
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
