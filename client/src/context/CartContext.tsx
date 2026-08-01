import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem } from '../types/catalog';
import { zgToast } from '../utils/toast';

const STORAGE_KEY = 'zogone_cart';

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function itemKey(item: Pick<CartItem, 'productId' | 'color' | 'size'>) {
  return `${item.productId}:${item.color}:${item.size}`;
}

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readCart());

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, 'qty'>, qty = 1) => {
      const key = itemKey(item);
      const existing = items.find((i) => itemKey(i) === key);
      const next = existing
        ? items.map((i) => (itemKey(i) === key ? { ...i, qty: i.qty + qty } : i))
        : [...items, { ...item, qty }];
      persist(next);
      zgToast.success('Added to cart');
    },
    [items, persist],
  );

  const updateQty = useCallback(
    (key: string, qty: number) => {
      if (qty < 1) {
        persist(items.filter((i) => itemKey(i) !== key));
        return;
      }
      persist(items.map((i) => (itemKey(i) === key ? { ...i, qty } : i)));
    },
    [items, persist],
  );

  const removeItem = useCallback(
    (key: string) => persist(items.filter((i) => itemKey(i) !== key)),
    [items, persist],
  );

  const clear = useCallback(() => persist([]), [persist]);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
      addItem,
      updateQty,
      removeItem,
      clear,
    }),
    [items, addItem, updateQty, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function cartItemKey(item: Pick<CartItem, 'productId' | 'color' | 'size'>) {
  return itemKey(item);
}
