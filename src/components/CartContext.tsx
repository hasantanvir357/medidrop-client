'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CheckoutItemPayload } from '@/lib/api';

export interface CartItem {
  medicineId: string;
  name: string;
  buyMode: 'strip' | 'quantity';
  quantity: number;
  unitPrice: number;
  unitsPerStrip: number;
  stock: number;
}

interface CartContextValue {
  items: CartItem[];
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

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addItem = (incoming: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.medicineId === incoming.medicineId && i.buyMode === incoming.buyMode);
      if (idx === -1) return [...prev, incoming];
      const next = [...prev];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + incoming.quantity };
      return next;
    });
  };

  const updateQuantity = (medicineId: string, buyMode: 'strip' | 'quantity', quantity: number) => {
    if (quantity <= 0) {
      removeItem(medicineId, buyMode);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.medicineId === medicineId && i.buyMode === buyMode ? { ...i, quantity } : i))
    );
  };

  const removeItem = (medicineId: string, buyMode: 'strip' | 'quantity') => {
    setItems((prev) => prev.filter((i) => !(i.medicineId === medicineId && i.buyMode === buyMode)));
  };

  const clearCart = () => setItems([]);

  const toCheckoutPayload = (): CheckoutItemPayload[] =>
    items.map((i) => ({
      medicineId: i.medicineId,
      buyMode: i.buyMode,
      quantity: i.quantity,
    }));

  const value = useMemo(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    return {
      items,
      totalCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      toCheckoutPayload,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
