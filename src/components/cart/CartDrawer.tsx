'use client';

import { useEffect } from 'react';
import { Loader2, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** The subset of a medicine the cart needs (kept structurally compatible). */
export type CartMedicine = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  strength?: string;
};

export type CartItem = {
  medicine: CartMedicine;
  quantity: number;
};

type CartDrawerProps = {
  open: boolean;
  items: CartItem[];
  placingOrder?: boolean;
  onClose: () => void;
  onIncrease: (medicineId: string) => void;
  onDecrease: (medicineId: string) => void;
  onRemove: (medicineId: string) => void;
  onPlaceOrder: () => void;
};

/**
 * Slide-in cart panel: adjust quantities, remove lines, see the ৳ subtotal
 * and place the order. Purely presentational — state lives in the page.
 */
export default function CartDrawer({
  open,
  items,
  placingOrder = false,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onPlaceOrder,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-sky-100 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-sky-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">Your Cart</h2>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
              <ShoppingCart className="h-9 w-9 text-slate-300" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">Your cart is empty</p>
              <p className="text-xs text-slate-500">
                Add medicines from the catalog to prepare your order.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map(({ medicine, quantity }) => (
                <li
                  key={medicine._id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {medicine.name}
                        {medicine.strength && (
                          <span className="ml-1 font-normal text-slate-500">
                            ({medicine.strength})
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">৳{medicine.price} each</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(medicine._id)}
                      aria-label={`Remove ${medicine.name} from cart`}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={() => onDecrease(medicine._id)}
                        disabled={quantity <= 1}
                        aria-label={`Decrease quantity of ${medicine.name}`}
                        className="rounded-l-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-medium text-slate-800">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onIncrease(medicine._id)}
                        disabled={quantity >= medicine.stock}
                        aria-label={`Increase quantity of ${medicine.name}`}
                        className="rounded-r-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-slate-900">
                      ৳{(medicine.price * quantity).toFixed(2)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="space-y-3 border-t border-slate-100 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">
              Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </span>
            <span className="text-lg font-bold text-emerald-700">৳{subtotal.toFixed(2)}</span>
          </div>
          <p className="text-xs text-slate-500">
            Payment integration comes later — orders are placed without online payment for now.
          </p>
          <Button
            type="button"
            onClick={onPlaceOrder}
            disabled={items.length === 0 || placingOrder}
            className="w-full bg-sky-600 text-white hover:bg-sky-700"
          >
            {placingOrder ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Placing order...
              </>
            ) : (
              'Place Order'
            )}
          </Button>
        </footer>
      </aside>
    </div>
  );
}
