'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { CheckoutItemPayload } from '@/lib/api';

export interface CartItem {
  medicineId: string;
  name: string;
  buyMode: 'strip' | 'quantity';
  quantity: number;
  /** Price of the counted unit: per piece in `quantity` mode, per strip in `strip` mode (see `AddToCartButton`). */
  unitPrice: number;
  unitsPerStrip: number;
  stock: number;
}

interface CartContextValue {
  items: CartItem[];
  /** True once the persisted cart has been read from localStorage. */
  hydrated: boolean;
  totalCount: number;
  subtotal: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (medicineId: string, buyMode: 'strip' | 'quantity', quantity: number) => void;
  removeItem: (medicineId: string, buyMode: 'strip' | 'quantity') => void;
  clearCart: () => void;
  toCheckoutPayload: () => CheckoutItemPayload[];
}

const STORAGE_KEY = 'medidrop_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

/**
 * The cart lives in a tiny external store (module scope) instead of React
 * state. That lets the provider hydrate from localStorage in an effect —
 * keeping server HTML and the first client render identical — without ever
 * calling setState inside the effect (see `react-hooks/set-state-in-effect`).
 *
 * The initial snapshot must be the same constant the server renders with,
 * otherwise React reports a hydration mismatch.
 */
type CartSnapshot = { items: CartItem[]; hydrated: boolean };

const EMPTY_SNAPSHOT: CartSnapshot = { items: [], hydrated: false };
let snapshot: CartSnapshot = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartSnapshot {
  return snapshot;
}

function getServerSnapshot(): CartSnapshot {
  return EMPTY_SNAPSHOT;
}

function emit() {
  listeners.forEach((listener) => listener());
}

/** Reads the persisted cart; returns an empty cart on missing/corrupt data. */
function readPersistedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

/** Applies a new cart, persists it, and notifies React subscribers. */
function commit(items: CartItem[], hydrated: boolean) {
  snapshot = { items, hydrated };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
  emit();
}

/** Pieces per strip, guarding against corrupt or legacy stored values. */
function stripSize(item: Pick<CartItem, 'unitsPerStrip'>): number {
  return Math.max(1, Math.floor(item.unitsPerStrip));
}

/**
 * Largest quantity the line's purchase mode allows given available stock —
 * strips are expanded to pieces first (mirrors `maxQuantity` in `@/lib/cart`).
 * Returns 0 when nothing sellable is left.
 */
function maxQuantityFor(item: Pick<CartItem, 'buyMode' | 'stock' | 'unitsPerStrip'>): number {
  const stock = Math.max(0, Math.floor(item.stock));
  return item.buyMode === 'strip' ? Math.floor(stock / stripSize(item)) : stock;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { items, hydrated } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Restore the persisted cart once on the client. Reading happens here rather
  // than during render so the client's first render matches the server HTML;
  // the result reaches React through the store subscription, not setState.
  useEffect(() => {
    commit(readPersistedCart(), true);
  }, []);

  const addItem = useCallback((incoming: CartItem) => {
    const prev = snapshot.items;
    const max = maxQuantityFor(incoming);
    // Nothing sellable left — mirror `addMedicineToCart` and refuse the add.
    if (max < 1) return;

    const quantity = Math.min(Math.max(1, incoming.quantity), max);
    const idx = prev.findIndex((i) => i.medicineId === incoming.medicineId && i.buyMode === incoming.buyMode);
    const next =
      idx === -1
        ? [...prev, { ...incoming, quantity }]
        : // Merge quantities, but take the fresh metadata (name/price/stock
          // can change between visits) from the incoming item.
          prev.map((item, index) =>
            index === idx ? { ...incoming, quantity: Math.min(item.quantity + quantity, max) } : item
          );
    commit(next, snapshot.hydrated);
  }, []);

  const removeItem = useCallback((medicineId: string, buyMode: 'strip' | 'quantity') => {
    const prev = snapshot.items;
    const next = prev.filter((i) => !(i.medicineId === medicineId && i.buyMode === buyMode));
    if (next.length === prev.length) return;
    commit(next, snapshot.hydrated);
  }, []);

  const updateQuantity = useCallback(
    (medicineId: string, buyMode: 'strip' | 'quantity', quantity: number) => {
      if (quantity <= 0) {
        removeItem(medicineId, buyMode);
        return;
      }
      let changed = false;
      const next = snapshot.items.map((i) => {
        if (i.medicineId !== medicineId || i.buyMode !== buyMode) return i;
        const max = maxQuantityFor(i);
        // Decrements keep at least 1 so the line can still be removed;
        // increases never exceed stock. A line already above its limit (stock
        // shrank since it was added) stays put until the caller decrements it.
        const target =
          quantity <= i.quantity
            ? Math.max(1, quantity)
            : Math.min(quantity, Math.max(i.quantity, max));
        if (target === i.quantity) return i;
        changed = true;
        return { ...i, quantity: target };
      });
      if (!changed) return;
      commit(next, snapshot.hydrated);
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    if (snapshot.items.length === 0) return;
    commit([], snapshot.hydrated);
  }, []);

  const toCheckoutPayload = useCallback(
    (): CheckoutItemPayload[] =>
      items.map((i) => ({
        medicineId: i.medicineId,
        buyMode: i.buyMode,
        quantity: i.quantity,
      })),
    [items]
  );

  const value = useMemo(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    // `unitPrice` is the price of the counted unit (strip or piece), so the
    // line total is simply price × quantity.
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    return {
      items,
      hydrated,
      totalCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      toCheckoutPayload,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart, toCheckoutPayload]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
