import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { CATALOG, type VariantId } from '../data/catalog';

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

interface CartState extends PersistedState {
  screen: Screen;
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

    return {
      items,
      appliedCouponCode:
        typeof parsed.appliedCouponCode === 'string'
          ? parsed.appliedCouponCode
          : null,
    };
  } catch {
    return { items: [], appliedCouponCode: null };
  }
}

function readInitialScreen(): Screen {
  if (typeof window === 'undefined') return 'listing';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'bag' || hash === 'coupons') return hash;
  return 'listing';
}

type Action =
  | { type: 'NAVIGATE'; screen: Screen }
  | { type: 'ADD_ITEM'; recordId: string; variant: VariantId };

function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, screen: action.screen };

    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) =>
          item.recordId === action.recordId && item.variant === action.variant
      );

      if (existingIndex === -1) {
        return {
          ...state,
          items: [
            ...state.items,
            { recordId: action.recordId, variant: action.variant, quantity: 1 },
          ],
        };
      }

      const nextItems = state.items.map((item, idx) =>
        idx === existingIndex
          ? {
              ...item,
              quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + 1),
            }
          : item
      );
      return { ...state, items: nextItems };
    }

    default:
      return state;
  }
}

interface CartContextValue {
  screen: Screen;
  items: BagItem[];
  totalItemsCount: number;
  appliedCouponCode: string | null;
  navigate: (screen: Screen) => void;
  addItem: (recordId: string, variant: VariantId) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, () => {
    const persisted = readInitialPersistedState();
    return {
      ...persisted,
      screen: readInitialScreen(),
    };
  });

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
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const totalItemsCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      screen: state.screen,
      items: state.items,
      totalItemsCount,
      appliedCouponCode: state.appliedCouponCode,
      navigate: (screen) => dispatch({ type: 'NAVIGATE', screen }),
      addItem: (recordId, variant) =>
        dispatch({ type: 'ADD_ITEM', recordId, variant }),
    }),
    [state.screen, state.items, totalItemsCount, state.appliedCouponCode]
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
