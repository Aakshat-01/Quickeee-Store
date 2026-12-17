import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { ALL_BANKS, POPULAR_BANKS, type Address } from '../data/coupons';
import { useCart } from '../store/cartStore';
import {
  COD_MAX_PAYABLE,
  detectCardNetwork,
  formatCardNumberGroups,
  formatExpiryInput,
  formatINR,
  isCodAllowed,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateUpiId,
} from '../store/money';

type PaymentMode = 'upi' | 'card' | 'netbanking' | 'cod';
type UpiApp = 'Google Pay' | 'PhonePe' | 'Paytm';

const UPI_APPS: UpiApp[] = ['Google Pay', 'PhonePe', 'Paytm'];

export function CheckoutScreen() {
  const {
    resolvedItems,
    totalItemsCount,
    breakdown,
    addresses,
    selectedAddressId,
    selectAddress,
    addAddress,
    completeOrder,
    navigate,
  } = useCart();

  const selectedAddress =
    addresses.find((addr) => addr.id === selectedAddressId) ?? addresses[0];

  const [showAddressList, setShowAddressList] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState<Omit<Address, 'id'>>({
    name: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    tag: 'Home',
  });
  const [addrError, setAddrError] = useState<string | null>(null);

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('upi');
  const [upiApp, setUpiApp] = useState<UpiApp>('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [upiTouched, setUpiTouched] = useState(false);

  // Card fields remain strictly transient in component state and are never saved.
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardTouched, setCardTouched] = useState({
    number: false,
    expiry: false,
    cvv: false,
    name: false,
  });

  const [selectedBank, setSelectedBank] = useState<string>(POPULAR_BANKS[0]);

  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const submitLockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const codAllowed = isCodAllowed(breakdown.payable);

  useEffect(() => {
    if (resolvedItems.length === 0) {
      navigate('bag');
    }
  }, [resolvedItems.length, navigate]);

  useEffect(() => {
    if (paymentMode === 'cod' && !codAllowed) {
      setPaymentMode('upi');
    }
  }, [paymentMode, codAllowed]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (resolvedItems.length === 0) {
    return null;
  }

  const cardNetwork = detectCardNetwork(cardNumber);
  const upiValid = validateUpiId(upiId);
  const cardNumberValid = validateCardNumber(cardNumber);
  const cardExpiryValid = validateExpiry(cardExpiry);
  const cardCvvValid = validateCvv(cardCvv);
  const cardNameValid = validateCardName(cardName);
  const cardValid =
    cardNumberValid && cardExpiryValid && cardCvvValid && cardNameValid;

  const isSelectedMethodValid =
    paymentMode === 'upi'
      ? upiValid
      : paymentMode === 'card'
        ? cardValid
        : paymentMode === 'netbanking'
          ? Boolean(selectedBank)
          : codAllowed;

  const showUpiError =
    !upiValid && (upiTouched || upiId.trim().length > 0);
  const payButtonLabel =
    paymentMode === 'cod'
      ? `Place Order — ${formatINR(breakdown.payable)}`
      : `Pay ${formatINR(breakdown.payable)}`;

  const canPay =
    Boolean(selectedAddress) && isSelectedMethodValid && !isProcessing;

  const handleSaveNewAddress = (event: FormEvent) => {
    event.preventDefault();
    if (addrForm.name.trim().length < 2) {
      setAddrError('Enter recipient full name.');
      return;
    }
    if (!/^\d{10}$/.test(addrForm.phone.trim())) {
      setAddrError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (addrForm.line1.trim().length < 5) {
      setAddrError('Enter a complete street address.');
      return;
    }
    if (addrForm.city.trim().length < 2 || addrForm.state.trim().length < 2) {
      setAddrError('Enter both city and state.');
      return;
    }
    if (!/^\d{6}$/.test(addrForm.pincode.trim())) {
      setAddrError('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    addAddress({
      ...addrForm,
      name: addrForm.name.trim(),
      phone: addrForm.phone.trim(),
      line1: addrForm.line1.trim(),
      city: addrForm.city.trim(),
      state: addrForm.state.trim(),
      pincode: addrForm.pincode.trim(),
    });
    setAddrError(null);
    setShowNewAddressForm(false);
    setShowAddressList(false);
    setAddrForm({
      name: '',
      phone: '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
      tag: 'Home',
    });
  };

  const buildPaymentLabel = (): string => {
    if (paymentMode === 'upi') {
      return `UPI (${upiApp} • ${upiId.trim()})`;
    }
    if (paymentMode === 'card') {
      const last4 = cardNumber.replace(/\D/g, '').slice(-4);
      return `${cardNetwork ?? 'Card'} •••• ${last4}`;
    }
    if (paymentMode === 'netbanking') {
      return `Net Banking (${selectedBank})`;
    }
    return 'Cash on Delivery';
  };

  const handlePay = () => {
    if (!canPay || submitLockRef.current) return;

    submitLockRef.current = true;
    setIsProcessing(true);
    setPaymentError(null);

    timerRef.current = window.setTimeout(() => {
      if (
        paymentMode === 'upi' &&
        upiId.trim().toLowerCase() === 'fail@upi'
      ) {
        submitLockRef.current = false;
        setIsProcessing(false);
        setPaymentError(
          'Payment declined by UPI handle fail@upi. Check your UPI ID or choose another payment method.'
        );
        return;
      }

      const label = buildPaymentLabel();
      submitLockRef.current = false;
      setIsProcessing(false);
      completeOrder(label);
    }, 850);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-6 sm:pt-8 lg:pb-12">
      <div className="border-b-2 border-ink pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          Secure Mock Checkout
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
          Delivery &amp; Payment
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Saved Delivery Address Card */}
          <div className="border-2 border-ink bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/20 pb-3">
              <div className="flex items-center gap-2">
                <MapPin
                  className="h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Delivery Address
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressList((prev) => !prev);
                    setShowNewAddressForm(false);
                  }}
                  className="min-h-[44px] border-2 border-ink bg-cream px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:bg-cream-dark"
                >
                  {showAddressList ? 'Close' : 'Change'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewAddressForm((prev) => !prev);
                    setShowAddressList(false);
                    setAddrError(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-ink bg-paper px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:bg-cream-dark"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add New</span>
                </button>
              </div>
            </div>

            {selectedAddress && (
              <div className="mt-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-ink">
                    {selectedAddress.name}
                  </span>
                  <span className="border border-ink bg-cream px-2 py-0.5 font-mono text-[11px] font-semibold uppercase">
                    {selectedAddress.tag}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">
                  {selectedAddress.line1}, {selectedAddress.city},{' '}
                  {selectedAddress.state} - {selectedAddress.pincode}
                </p>
                <p className="mt-1 font-mono text-xs text-ink">
                  Mobile: {selectedAddress.phone}
                </p>
              </div>
            )}

            {showAddressList && (
              <div
                className="mt-4 space-y-2 border-t border-ink/20 pt-4"
                role="radiogroup"
                aria-label="Choose saved address"
              >
                {addresses.map((addr) => {
                  const isCurrent = addr.id === selectedAddress?.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      role="radio"
                      aria-checked={isCurrent}
                      onClick={() => {
                        selectAddress(addr.id);
                        setShowAddressList(false);
                      }}
                      className={`flex min-h-[56px] w-full items-start gap-3 border-2 p-3 text-left ${
                        isCurrent
                          ? 'border-ink bg-cream shadow-[2px_2px_0px_#FF4D00]'
                          : 'border-ink/30 bg-paper hover:border-ink'
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          isCurrent ? 'border-accent' : 'border-ink'
                        }`}
                        aria-hidden="true"
                      >
                        {isCurrent && (
                          <span className="h-2 w-2 rounded-full bg-accent" />
                        )}
                      </span>
                      <div className="min-w-0 text-xs">
                        <p className="font-mono font-bold text-ink">
                          {addr.name} ({addr.tag})
                        </p>
                        <p className="mt-0.5 text-ink-muted">
                          {addr.line1}, {addr.city}, {addr.state} -{' '}
                          {addr.pincode}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {showNewAddressForm && (
              <form
                onSubmit={handleSaveNewAddress}
                noValidate
                className="mt-4 space-y-3 border-t border-ink/20 pt-4"
              >
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Add Mocked Delivery Address
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="addr-name"
                      className="block font-mono text-[11px] font-semibold uppercase text-ink"
                    >
                      Full Name
                    </label>
                    <input
                      id="addr-name"
                      type="text"
                      value={addrForm.name}
                      onChange={(e) =>
                        setAddrForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="addr-phone"
                      className="block font-mono text-[11px] font-semibold uppercase text-ink"
                    >
                      10-Digit Mobile
                    </label>
                    <input
                      id="addr-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={addrForm.phone}
                      onChange={(e) =>
                        setAddrForm((p) => ({
                          ...p,
                          phone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 font-mono text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="addr-line1"
                    className="block font-mono text-[11px] font-semibold uppercase text-ink"
                  >
                    Street / Apartment
                  </label>
                  <input
                    id="addr-line1"
                    type="text"
                    value={addrForm.line1}
                    onChange={(e) =>
                      setAddrForm((p) => ({ ...p, line1: e.target.value }))
                    }
                    className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="addr-city"
                      className="block font-mono text-[11px] font-semibold uppercase text-ink"
                    >
                      City
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={addrForm.city}
                      onChange={(e) =>
                        setAddrForm((p) => ({ ...p, city: e.target.value }))
                      }
                      className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="addr-state"
                      className="block font-mono text-[11px] font-semibold uppercase text-ink"
                    >
                      State
                    </label>
                    <input
                      id="addr-state"
                      type="text"
                      value={addrForm.state}
                      onChange={(e) =>
                        setAddrForm((p) => ({ ...p, state: e.target.value }))
                      }
                      className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="addr-pin"
                      className="block font-mono text-[11px] font-semibold uppercase text-ink"
                    >
                      PIN Code
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={addrForm.pincode}
                      onChange={(e) =>
                        setAddrForm((p) => ({
                          ...p,
                          pincode: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="mt-1 min-h-[44px] w-full border-2 border-ink bg-cream px-3 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    {(['Home', 'Studio', 'Work'] as const).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setAddrForm((p) => ({ ...p, tag }))}
                        className={`min-h-[44px] border-2 px-3 font-mono text-xs font-semibold uppercase ${
                          addrForm.tag === tag
                            ? 'border-ink bg-ink text-cream'
                            : 'border-ink/40 bg-paper text-ink'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="min-h-[44px] border-2 border-ink bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-accent-dark"
                  >
                    Save Address
                  </button>
                </div>

                {addrError && (
                  <p role="alert" className="font-mono text-xs text-danger">
                    {addrError}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Payment Methods */}
          <div className="border-2 border-ink bg-paper p-5">
            <h2 className="border-b border-ink/20 pb-3 font-display text-2xl font-extrabold uppercase tracking-tight">
              Payment Method
            </h2>

            <div
              className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              role="tablist"
              aria-label="Choose payment method"
            >
              <button
                type="button"
                role="tab"
                aria-selected={paymentMode === 'upi'}
                onClick={() => {
                  setPaymentMode('upi');
                  setPaymentError(null);
                }}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 border-2 px-2 py-2 font-mono text-xs font-semibold uppercase ${
                  paymentMode === 'upi'
                    ? 'border-ink bg-ink text-cream'
                    : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                }`}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>UPI</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentMode === 'card'}
                onClick={() => {
                  setPaymentMode('card');
                  setPaymentError(null);
                }}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 border-2 px-2 py-2 font-mono text-xs font-semibold uppercase ${
                  paymentMode === 'card'
                    ? 'border-ink bg-ink text-cream'
                    : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                }`}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Card</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentMode === 'netbanking'}
                onClick={() => {
                  setPaymentMode('netbanking');
                  setPaymentError(null);
                }}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 border-2 px-2 py-2 font-mono text-xs font-semibold uppercase ${
                  paymentMode === 'netbanking'
                    ? 'border-ink bg-ink text-cream'
                    : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                }`}
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>Net Banking</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentMode === 'cod'}
                disabled={!codAllowed}
                aria-disabled={!codAllowed}
                onClick={() => {
                  if (!codAllowed) return;
                  setPaymentMode('cod');
                  setPaymentError(null);
                }}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 border-2 px-2 py-2 font-mono text-xs font-semibold uppercase ${
                  !codAllowed
                    ? 'cursor-not-allowed border-ink/30 bg-cream-dark/70 text-ink-muted'
                    : paymentMode === 'cod'
                      ? 'border-ink bg-ink text-cream'
                      : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                }`}
              >
                <Banknote className="h-4 w-4" aria-hidden="true" />
                <span>COD</span>
              </button>
            </div>

            {!codAllowed && (
              <p className="mt-3 flex items-center gap-2 border border-ink/40 bg-cream px-3 py-2 font-mono text-xs text-ink-muted">
                <Lock className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  Cash on Delivery is available only for orders under{' '}
                  {formatINR(COD_MAX_PAYABLE)}. Current payable is{' '}
                  {formatINR(breakdown.payable)}.
                </span>
              </p>
            )}

            {paymentError && (
              <div
                role="alert"
                className="mt-4 flex flex-col justify-between gap-3 border-2 border-danger bg-paper p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <p className="font-mono text-xs font-medium text-danger">
                    {paymentError}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentError(null);
                    setUpiId('');
                    setUpiTouched(false);
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border-2 border-ink bg-cream px-3.5 font-mono text-xs font-semibold uppercase text-ink hover:bg-cream-dark"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* UPI Panel */}
            {paymentMode === 'upi' && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Choose UPI App
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiApp(app)}
                        aria-pressed={upiApp === app}
                        className={`min-h-[44px] border-2 px-4 font-mono text-xs font-semibold uppercase ${
                          upiApp === app
                            ? 'border-ink bg-accent text-paper'
                            : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="upi-id-input"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                  >
                    UPI ID
                  </label>
                  <input
                    id="upi-id-input"
                    type="text"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      if (paymentError) setPaymentError(null);
                    }}
                    onBlur={() => setUpiTouched(true)}
                    placeholder="name@bank"
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={showUpiError ? 'true' : 'false'}
                    aria-describedby={showUpiError ? 'upi-id-error' : undefined}
                    className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3.5 font-mono text-sm text-ink placeholder:text-ink-muted"
                  />
                  <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                    Enter your UPI handle (use fail@upi to simulate a declined payment).
                  </p>
                  {showUpiError && (
                    <p
                      id="upi-id-error"
                      role="alert"
                      className="mt-1 font-mono text-xs text-danger"
                    >
                      Enter a valid UPI ID in handle@provider format.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Card Panel */}
            {paymentMode === 'card' && (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-2 border border-ink/40 bg-cream px-3 py-2 font-mono text-[11px] text-ink-muted">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    Mocked card form only. Do not enter real card details — input stays in memory and is never saved.
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="card-number-input"
                      className="font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                    >
                      Card Number
                    </label>
                    {cardNetwork && (
                      <span className="border border-ink bg-accent px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-paper">
                        {cardNetwork}
                      </span>
                    )}
                  </div>
                  <input
                    id="card-number-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) =>
                      setCardNumber(formatCardNumberGroups(e.target.value))
                    }
                    onBlur={() =>
                      setCardTouched((prev) => ({ ...prev, number: true }))
                    }
                    placeholder="0000 0000 0000 0000"
                    autoComplete="off"
                    className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3.5 font-mono text-sm tracking-wider text-ink"
                  />
                  {cardTouched.number && !cardNumberValid && (
                    <p role="alert" className="mt-1 font-mono text-xs text-danger">
                      Enter a 16-digit mocked card number.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="card-expiry-input"
                      className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                    >
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="card-expiry-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) =>
                        setCardExpiry(formatExpiryInput(e.target.value))
                      }
                      onBlur={() =>
                        setCardTouched((prev) => ({ ...prev, expiry: true }))
                      }
                      placeholder="MM/YY"
                      autoComplete="off"
                      className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3.5 font-mono text-sm text-ink"
                    />
                    {cardTouched.expiry && !cardExpiryValid && (
                      <p role="alert" className="mt-1 font-mono text-xs text-danger">
                        Enter a valid future MM/YY date.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="card-cvv-input"
                      className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                    >
                      CVV
                    </label>
                    <input
                      id="card-cvv-input"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) =>
                        setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      onBlur={() =>
                        setCardTouched((prev) => ({ ...prev, cvv: true }))
                      }
                      placeholder="•••"
                      autoComplete="off"
                      className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3.5 font-mono text-sm text-ink"
                    />
                    {cardTouched.cvv && !cardCvvValid && (
                      <p role="alert" className="mt-1 font-mono text-xs text-danger">
                        Enter a 3 or 4 digit CVV.
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="card-name-input"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                  >
                    Name on Card
                  </label>
                  <input
                    id="card-name-input"
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    onBlur={() =>
                      setCardTouched((prev) => ({ ...prev, name: true }))
                    }
                    placeholder="Cardholder full name"
                    autoComplete="off"
                    className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3.5 text-sm text-ink"
                  />
                  {cardTouched.name && !cardNameValid && (
                    <p role="alert" className="mt-1 font-mono text-xs text-danger">
                      Enter the cardholder name.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Net Banking Panel */}
            {paymentMode === 'netbanking' && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Popular Banks
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        aria-pressed={selectedBank === bank}
                        className={`min-h-[44px] border-2 px-3 text-left font-mono text-xs font-semibold ${
                          selectedBank === bank
                            ? 'border-ink bg-accent text-paper'
                            : 'border-ink bg-cream text-ink hover:bg-cream-dark'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="netbanking-select"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                  >
                    All Supported Banks
                  </label>
                  <select
                    id="netbanking-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full border-2 border-ink bg-cream px-3 font-mono text-xs font-medium text-ink"
                  >
                    {ALL_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Cash on Delivery Panel */}
            {paymentMode === 'cod' && codAllowed && (
              <div className="mt-5 border-2 border-ink bg-cream p-4">
                <p className="font-mono text-xs font-bold uppercase text-ink">
                  Cash / UPI on Delivery Eligible
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Pay{' '}
                  <strong className="font-mono text-ink">
                    {formatINR(breakdown.payable)}
                  </strong>{' '}
                  at your doorstep when your records arrive.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Sticky Order Summary Side Panel */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="border-2 border-ink bg-paper p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Items in Order ({totalItemsCount})
              </p>
              <ul className="mt-3 max-h-48 space-y-2 overflow-y-auto border-t border-ink/15 pt-3 text-xs">
                {resolvedItems.map((item) => (
                  <li
                    key={`${item.recordId}-${item.variant}`}
                    className="flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {item.record.title}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        {item.pricing.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-ink">
                      {formatINR(item.linePrice)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <PriceBreakdown breakdown={breakdown} title="Order Summary" />

            <button
              type="button"
              disabled={!canPay}
              onClick={handlePay}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 border-2 border-ink bg-accent px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-paper shadow-[4px_4px_0px_#141210] transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-ink/25 disabled:text-ink-muted disabled:shadow-none"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <span>{payButtonLabel}</span>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Order Summary + Pay Bar */}
      <div className="sticky bottom-0 z-40 -mx-4 mt-6 border-t-2 border-ink bg-paper shadow-[0_-4px_0px_#141210] lg:hidden">
        {mobileSummaryOpen && (
          <div className="max-h-[55vh] overflow-y-auto border-b-2 border-ink bg-cream p-4">
            <ul className="mb-3 space-y-1.5 border-b border-ink/20 pb-3 text-xs">
              {resolvedItems.map((item) => (
                <li
                  key={`${item.recordId}-${item.variant}`}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate font-medium text-ink">
                    {item.record.title} ({item.pricing.variantLabel}) ×{' '}
                    {item.quantity}
                  </span>
                  <span className="shrink-0 font-mono font-semibold tabular-nums">
                    {formatINR(item.linePrice)}
                  </span>
                </li>
              ))}
            </ul>
            <PriceBreakdown breakdown={breakdown} title="Order Summary" />
          </div>
        )}

        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((prev) => !prev)}
              aria-expanded={mobileSummaryOpen}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold uppercase text-ink"
            >
              <span>
                Summary ({totalItemsCount}{' '}
                {totalItemsCount === 1 ? 'item' : 'items'})
              </span>
              {mobileSummaryOpen ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <span className="font-mono text-lg font-bold tabular-nums text-ink">
              {formatINR(breakdown.payable)}
            </span>
          </div>

          <button
            type="button"
            disabled={!canPay}
            onClick={handlePay}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 border-2 border-ink bg-accent px-4 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-paper shadow-[3px_3px_0px_#141210] transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-ink/25 disabled:text-ink-muted disabled:shadow-none"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Processing Payment...</span>
              </>
            ) : (
              <span>{payButtonLabel}</span>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
