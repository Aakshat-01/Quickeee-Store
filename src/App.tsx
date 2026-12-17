import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { BagScreen } from './screens/BagScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { CouponsScreen } from './screens/CouponsScreen';
import { ListingScreen } from './screens/ListingScreen';
import { SuccessScreen } from './screens/SuccessScreen';
import { CartProvider, useCart } from './store/cartStore';

function StorefrontShell() {
  const { screen } = useCart();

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
          <SuccessScreen />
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
