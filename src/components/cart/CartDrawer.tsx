'use client';

import { useEffect } from 'react';
import { Loader2, Minus, Pill, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  canSellStrip,
  cartLineCount,
  cartTotal,
  cartUnits,
  decreaseItem,
  increaseItem,
  itemLabel,
  itemTotal,
  maxQuantity,
  unitsPerStrip,
  type CartItem,
  type CartMode,
} from '@/lib/cart';

export type { CartItem, CartMode };
export type { CartMedicine } from '@/lib/cart';

type CartDrawerProps = {
  open: boolean;
  items: CartItem[];
  placingOrder?: boolean;
  onClose: () => void;
  onIncrease: (medicineId: string) => void;
  onDecrease: (medicineId: string) => void;
  /** Switch a line between `Strip` and `Quantity` purchasing. */
  onModeChange: (medicineId: string, mode: CartMode) => void;
  onRemove: (medicineId: string) => void;
  onPlaceOrder: () => void;
};

/** Segmented Strip / Quantity switch used on every cart line. */
function ModeToggle({
  medicineId,
  name,
  item,
  disabled,
  onModeChange,
}: {
  medicineId: string;
  name: string;
  item: CartItem;
  disabled: boolean;
  onModeChange: (medicineId: string, mode: CartMode) => void;
}) {
  const options: { mode: CartMode; label: string; title: string }[] = [
    { mode: 'strip', label: 'Strip', title: `Sold by strip (${unitsPerStrip(item.medicine)} pcs each)` },
    { mode: 'quantity', label: 'Quantity', title: 'Sold by individual pcs' },
  ];

  return (
    <div
      role="group"
      aria-label={`Purchase mode for ${name}`}
      className="inline-flex rounded-lg border border-sky-200 bg-sky-50/60 p-0.5"
    >
      {options.map((option) => {
        const active = item.mode === option.mode;
        const unavailable = option.mode === 'strip' && !canSellStrip(item.medicine);
        return (
          <button
            key={option.mode}
            type="button"
            title={option.title}
            aria-pressed={active}
            disabled={disabled || unavailable}
            onClick={() => onModeChange(medicineId, option.mode)}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              active ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Slide-in cart panel: adjust quantities, switch between Strip and Quantity
 * purchasing, remove lines, see the ৳ subtotal and place the order.
 * Purely presentational — state lives in the page.
 */
export default function CartDrawer({
  open,
  items,
  placingOrder = false,
  onClose,
  onIncrease,
  onDecrease,
  onModeChange,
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

  const totalUnits = cartUnits(items);
  const lineCount = cartLineCount(items);
  const subtotal = cartTotal(items);

  return (
    <div className="fixed inset-0 z-60" role="dialog" aria-modal="true" aria-label="Shopping cart">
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
              {totalUnits} pcs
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
              {items.map((item) => {
                const { medicine, mode, quantity } = item;
                const max = maxQuantity(item);
                const stripAvailable = canSellStrip(medicine);
                const atMax = quantity >= max;

                return (
                  <li
                    key={medicine._id}
                    className="rounded-xl border border-sky-100 bg-sky-50/50 p-3"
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
                        <p className="mt-0.5 text-xs text-slate-500">
                          ৳{medicine.price} / pcs · {itemLabel(item)}
                        </p>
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

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <ModeToggle
                        medicineId={medicine._id}
                        name={medicine.name}
                        item={item}
                        disabled={placingOrder}
                        onModeChange={onModeChange}
                      />
                      {!stripAvailable && mode === 'strip' && (
                        <span className="text-[11px] text-amber-700">
                          Only {medicine.stock} pcs in stock
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white">
                        <button
                          type="button"
                          onClick={() => onDecrease(medicine._id)}
                          disabled={quantity <= 1 || placingOrder}
                          aria-label={`Decrease quantity of ${medicine.name}`}
                          className="rounded-l-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-14 text-center text-sm font-medium text-slate-800">
                          {mode === 'strip' ? `${quantity} Strip` : `${quantity} pcs`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrease(medicine._id)}
                          disabled={atMax || placingOrder}
                          aria-label={`Increase quantity of ${medicine.name}`}
                          className="rounded-r-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="block text-[11px] text-slate-500">
                          {itemLabel(item)}
                          {mode === 'strip' && (
                            <span className="ml-1 inline-flex items-center gap-1">
                              <Pill className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              {unitsPerStrip(medicine)} pcs / strip
                            </span>
                          )}
                        </span>
                        <span className="block text-sm font-bold text-slate-900">
                          ৳{itemTotal(item).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="space-y-3 border-t border-slate-100 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">
              Subtotal ({lineCount} {lineCount === 1 ? 'item' : 'items'} · {totalUnits} pcs)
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
