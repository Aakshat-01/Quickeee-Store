import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react';
import { CATALOG, type VariantId } from '../data/catalog';
import { COUPONS, MOCK_ADDRESSES, type Address } from '../data/coupons';
import {
  calculateBreakdown,
  evaluateCoupon,
  formatINR,
  isCouponExpired,
  reconcileCouponWithBag,
  resolveBagItems,
  type PriceBreakdown,
  type ResolvedBagItem,
} from './money';

export type Screen = 'listing' | 'bag' | 'coupons' | 'checkout' | 'success';

export interface BagItem {
  recordId: string;
  variant: VariantId;
  quantity: number;
}

interface PersistedState {
  items: BagItem[];
  appliedCouponCode: string | null;
}

export interface CartState extends PersistedState {
  screen: Screen;
  couponRemovedNotice: string | null;
}

const STORAGE_KEY = 'groove_vault_state_v1';
const MAX_ITEM_QUANTITY = 10;

function readInitialPersistedState(): PersistedState {
  if (typeof window === 'undefined') {
    return { items: [], appliedCouponCode: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], appliedCouponCode: null };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validRecordIds = new Set(CATALOG.map((record) => record.id));
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter(
          (item): item is BagItem =>
            Boolean(item) &&
            typeof item.recordId === 'string' &&
            validRecordIds.has(item.recordId) &&
            (item.variant === 'standard' ||
              item.variant === 'heavyweight' ||
              item.variant === 'coloured') &&
            typeof item.quantity === 'number' &&
            item.quantity >= 1 &&
            item.quantity <= MAX_ITEM_QUANTITY
        )
      : [];

    const persistedCoupon =
      typeof parsed.appliedCouponCode === 'string'
        ? parsed.appliedCouponCode
        : null;
    const { nextCouponCode } = reconcileCouponWithBag(
      items,
      CATALOG,
      persistedCoupon,
      COUPONS
    );

    return {
      items,
      appliedCouponCode: nextCouponCode,
    };
  } catch {
    return { items: [], appliedCouponCode: null };
  }
}

function readInitialScreen(hasItems: boolean): Screen {
  if (typeof window === 'undefined') return 'listing';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'bag' || hash === 'coupons') return hash;
  if (hash === 'checkout') return hasItems ? 'checkout' : 'bag';
  return 'listing';
}

export interface OrderConfirmation {
  orderId: string;
  items: ResolvedBagItem[];
  breakdown: PriceBreakdown;
  paymentLabel: string;
  address: Address;
  placedAtIso: string;
  estimatedDeliveryIso: string;
}

export type CartAction =
  | { type: 'NAVIGATE'; screen: Screen }
  | { type: 'ADD_ITEM'; recordId: string; variant: VariantId }
  | {
      type: 'UPDATE_QUANTITY';
      recordId: string;
      variant: VariantId;
      quantity: number;
    }
  | { type: 'REMOVE_ITEM'; recordId: string; variant: VariantId }
  | {
      type: 'CHANGE_VARIANT';
      recordId: string;
      oldVariant: VariantId;
      newVariant: VariantId;
    }
  | { type: 'APPLY_COUPON'; code: string }
  | { type: 'REMOVE_COUPON' }
  | { type: 'DISMISS_COUPON_NOTICE' }
  | { type: 'RESET_AFTER_ORDER' };

function applyBagItemsUpdate(
  state: CartState,
  nextItems: BagItem[]
): CartState {
  const { nextCouponCode, removalNotice } = reconcileCouponWithBag(
    nextItems,
    CATALOG,
    state.appliedCouponCode,
    COUPONS
  );

  return {
    ...state,
    items: nextItems,
    appliedCouponCode: nextCouponCode,
    couponRemovedNotice: removalNotice ?? state.couponRemovedNotice,
  };
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, screen: action.screen };

    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) =>
          item.recordId === action.recordId && item.variant === action.variant
      );

      const nextItems =
        existingIndex === -1
          ? [
              ...state.items,
              { recordId: action.recordId, variant: action.variant, quantity: 1 },
            ]
          : state.items.map((item, idx) =>
              idx === existingIndex
                ? {
                    ...item,
                    quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + 1),
                  }
                : item
            );

      return {
        ...state,
        items: nextItems,
        couponRemovedNotice: null,
      };
    }

    case 'UPDATE_QUANTITY': {
      const nextItems =
        action.quantity <= 0
          ? state.items.filter(
              (item) =>
                !(
                  item.recordId === action.recordId &&
                  item.variant === action.variant
                )
            )
          : state.items.map((item) =>
              item.recordId === action.recordId &&
              item.variant === action.variant
                ? {
                    ...item,
                    quantity: Math.min(MAX_ITEM_QUANTITY, action.quantity),
                  }
                : item
            );

      return applyBagItemsUpdate(state, nextItems);
    }

    case 'REMOVE_ITEM': {
      const nextItems = state.items.filter(
        (item) =>
          !(
            item.recordId === action.recordId && item.variant === action.variant
          )
      );
      return applyBagItemsUpdate(state, nextItems);
    }

    case 'CHANGE_VARIANT': {
      if (action.oldVariant === action.newVariant) return state;

      const sourceItem = state.items.find(
        (item) =>
          item.recordId === action.recordId &&
          item.variant === action.oldVariant
      );
      if (!sourceItem) return state;

      const targetExists = state.items.some(
        (item) =>
          item.recordId === action.recordId &&
          item.variant === action.newVariant
      );

      // Merge quantities when switching into a variant already present in the bag.
      const nextItems = targetExists
        ? state.items
            .filter(
              (item) =>
                !(
                  item.recordId === action.recordId &&
                  item.variant === action.oldVariant
                )
            )
            .map((item) =>
              item.recordId === action.recordId &&
              item.variant === action.newVariant
                ? {
                    ...item,
                    quantity: Math.min(
                      MAX_ITEM_QUANTITY,
                      item.quantity + sourceItem.quantity
                    ),
                  }
                : item
            )
        : state.items.map((item) =>
            item.recordId === action.recordId &&
            item.variant === action.oldVariant
              ? { ...item, variant: action.newVariant }
              : item
          );

      return applyBagItemsUpdate(state, nextItems);
    }

    case 'APPLY_COUPON':
      return {
        ...state,
        appliedCouponCode: action.code,
        couponRemovedNotice: null,
        screen: 'bag',
      };

    case 'REMOVE_COUPON':
      return {
        ...state,
        appliedCouponCode: null,
        couponRemovedNotice: null,
      };

    case 'DISMISS_COUPON_NOTICE':
      return {
        ...state,
        couponRemovedNotice: null,
      };

    case 'RESET_AFTER_ORDER':
      return {
        items: [],
        appliedCouponCode: null,
        couponRemovedNotice: null,
        screen: 'listing',
      };

    default:
      return state;
  }
}

interface CartContextValue {
  screen: Screen;
  items: BagItem[];
  resolvedItems: ResolvedBagItem[];
  totalItemsCount: number;
  appliedCouponCode: string | null;
  couponRemovedNotice: string | null;
  breakdown: PriceBreakdown;
  navigate: (screen: Screen) => void;
  addItem: (recordId: string, variant: VariantId) => void;
  updateQuantity: (
    recordId: string,
    variant: VariantId,
    quantity: number
  ) => void;
  removeItem: (recordId: string, variant: VariantId) => void;
  changeVariant: (
    recordId: string,
    oldVariant: VariantId,
    newVariant: VariantId
  ) => void;
  applyCoupon: (rawCode: string) => { ok: true } | { ok: false; error: string };
  removeCoupon: () => void;
  dismissCouponNotice: () => void;
  addresses: Address[];
  selectedAddressId: string;
  lastOrder: OrderConfirmation | null;
  selectAddress: (addressId: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (address: Address) => void;
  completeOrder: (paymentLabel: string) => void;
  finishShopping: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, () => {
    const persisted = readInitialPersistedState();
    return {
      ...persisted,
      screen: readInitialScreen(persisted.items.length > 0),
      couponRemovedNotice: null,
    };
  });

  const [addresses, setAddresses] = useState<Address[]>(MOCK_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    MOCK_ADDRESSES[0].id
  );
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [state.items, state.appliedCouponCode]);

  useEffect(() => {
    const nextHash = `#${state.screen}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [state.screen]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as Screen;
      if (hash === 'listing' || hash === 'bag' || hash === 'coupons') {
        dispatch({ type: 'NAVIGATE', screen: hash });
      } else if (hash === 'checkout') {
        dispatch({
          type: 'NAVIGATE',
          screen: state.items.length > 0 ? 'checkout' : 'bag',
        });
      } else if (hash === 'success') {
        dispatch({
          type: 'NAVIGATE',
          screen: lastOrder ? 'success' : 'listing',
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [state.items.length, lastOrder]);

  const resolvedItems = useMemo(
    () => resolveBagItems(state.items, CATALOG),
    [state.items]
  );

  const totalItemsCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const breakdown = useMemo(
    () =>
      calculateBreakdown(
        state.items,
        CATALOG,
        state.appliedCouponCode,
        COUPONS
      ),
    [state.items, state.appliedCouponCode]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      screen: state.screen,
      items: state.items,
      resolvedItems,
      totalItemsCount,
      appliedCouponCode: state.appliedCouponCode,
      couponRemovedNotice: state.couponRemovedNotice,
      breakdown,
      navigate: (screen) => {
        if (screen === 'checkout' && state.items.length === 0) {
          dispatch({ type: 'NAVIGATE', screen: 'bag' });
          return;
        }
        if (screen === 'success' && !lastOrder) {
          dispatch({ type: 'NAVIGATE', screen: 'listing' });
          return;
        }
        dispatch({ type: 'NAVIGATE', screen });
      },
      addItem: (recordId, variant) =>
        dispatch({ type: 'ADD_ITEM', recordId, variant }),
      updateQuantity: (recordId, variant, quantity) =>
        dispatch({ type: 'UPDATE_QUANTITY', recordId, variant, quantity }),
      removeItem: (recordId, variant) =>
        dispatch({ type: 'REMOVE_ITEM', recordId, variant }),
      changeVariant: (recordId, oldVariant, newVariant) =>
        dispatch({
          type: 'CHANGE_VARIANT',
          recordId,
          oldVariant,
          newVariant,
        }),
      applyCoupon: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        if (!normalized) {
          return { ok: false, error: 'Enter a coupon code to apply.' };
        }

        const coupon = COUPONS.find(
          (item) => item.code.toUpperCase() === normalized
        );
        if (!coupon) {
          return {
            ok: false,
            error:
              'Coupon code not recognized. Check the spelling or choose an offer below.',
          };
        }

        if (isCouponExpired(coupon)) {
          return {
            ok: false,
            error: `Coupon ${coupon.code} expired on ${coupon.expiresAt}.`,
          };
        }

        if (breakdown.bagSubtotal <= 0) {
          return {
            ok: false,
            error: 'Add at least one record to your bag before applying a coupon.',
          };
        }

        const evaluation = evaluateCoupon(coupon, breakdown.bagSubtotal);
        if (!evaluation.eligible) {
          return {
            ok: false,
            error: `Add ${formatINR(coupon.minOrder - breakdown.bagSubtotal)} more in records to unlock ${coupon.code} (minimum subtotal ${formatINR(coupon.minOrder)}).`,
          };
        }

        dispatch({ type: 'APPLY_COUPON', code: coupon.code });
        return { ok: true };
      },
      removeCoupon: () => dispatch({ type: 'REMOVE_COUPON' }),
      dismissCouponNotice: () => dispatch({ type: 'DISMISS_COUPON_NOTICE' }),
      addresses,
      selectedAddressId,
      lastOrder,
      selectAddress: (addressId) => setSelectedAddressId(addressId),
      addAddress: (addressInput) => {
        const nextAddress: Address = {
          ...addressInput,
          id: `addr-${Date.now()}`,
        };
        setAddresses((prev) => [nextAddress, ...prev]);
        setSelectedAddressId(nextAddress.id);
      },
      updateAddress: (updated) => {
        setAddresses((prev) =>
          prev.map((addr) => (addr.id === updated.id ? updated : addr))
        );
      },
      completeOrder: (paymentLabel) => {
        const placedAt = new Date();
        const estimated = new Date(placedAt);
        estimated.setDate(estimated.getDate() + 4);
        const activeAddress =
          addresses.find((addr) => addr.id === selectedAddressId) ??
          addresses[0];

        setLastOrder({
          orderId: `GV-${String(placedAt.getFullYear()).slice(-2)}${String(
            Math.floor(100000 + Math.random() * 900000)
          )}`,
          items: resolvedItems,
          breakdown,
          paymentLabel,
          address: activeAddress,
          placedAtIso: placedAt.toISOString(),
          estimatedDeliveryIso: estimated.toISOString(),
        });
        dispatch({ type: 'NAVIGATE', screen: 'success' });
      },
      finishShopping: () => {
        setLastOrder(null);
        dispatch({ type: 'RESET_AFTER_ORDER' });
      },
    }),
    [
      state.screen,
      state.items,
      resolvedItems,
      totalItemsCount,
      state.appliedCouponCode,
      state.couponRemovedNotice,
      breakdown,
      addresses,
      selectedAddressId,
      lastOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
