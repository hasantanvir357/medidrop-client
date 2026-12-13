/**
 * Cart domain helpers shared by the `/medicines` catalog and the cart drawer.
 *
 * Two purchase modes are supported:
 *  - `strip`    → quantity counts strips; each strip holds `unitsPerStrip`
 *                 pieces (10 by default, overridable per medicine),
 *                 so stock is reduced by `stripCount * unitsPerStrip`.
 *  - `quantity` → quantity counts individual pieces (1, 2, 3 … pcs),
 *                 so stock is reduced by exactly that many pieces.
 */

export type CartMode = 'strip' | 'quantity';

/** Fallback when a medicine does not declare its own strip size. */
export const DEFAULT_UNITS_PER_STRIP = 10;

/** The subset of a medicine the cart needs (kept structurally compatible). */
export type CartMedicine = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  strength?: string;
  genericName?: string;
  /** Pieces per strip; defaults to `DEFAULT_UNITS_PER_STRIP`. */
  unitsPerStrip?: number;
};

export type CartItem = {
  medicine: CartMedicine;
  mode: CartMode;
  /** Strips when `mode === 'strip'`, pieces when `mode === 'quantity'`. */
  quantity: number;
};

/** Pieces contained in one strip of this medicine (configurable per item). */
export function unitsPerStrip(medicine: CartMedicine): number {
  const configured = medicine.unitsPerStrip;
  return typeof configured === 'number' && configured > 0
    ? Math.floor(configured)
    : DEFAULT_UNITS_PER_STRIP;
}

/** Whether a strip can be sold at all (needs at least one full strip in stock). */
export function canSellStrip(medicine: CartMedicine): boolean {
  return medicine.stock >= unitsPerStrip(medicine);
}

/** Total pieces a cart line occupies — what stock is deducted by. */
export function itemUnits(item: CartItem): number {
  return item.mode === 'strip' ? item.quantity * unitsPerStrip(item.medicine) : item.quantity;
}

/** Highest quantity the current mode allows, given available stock. */
export function maxQuantity(item: CartItem): number {
  const stock = Math.max(0, item.medicine.stock);
  if (item.mode === 'strip') return Math.floor(stock / unitsPerStrip(item.medicine));
  return stock;
}

/** Human readable label, e.g. `1 Strip (10 pcs)` or `3 pcs`. */
export function itemLabel(item: CartItem): string {
  const pieces = item.quantity * (item.mode === 'strip' ? unitsPerStrip(item.medicine) : 1);
  return item.mode === 'strip'
    ? `${item.quantity} Strip (${pieces} pcs)`
    : `${item.quantity} pcs`;
}

/** Line total in ৳, priced per piece regardless of the purchase mode. */
export function itemTotal(item: CartItem): number {
  return item.medicine.price * itemUnits(item);
}

/** Total pieces across the cart (matches what is deducted from stock). */
export function cartUnits(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + itemUnits(item), 0);
}

/** Total number of cart lines. */
export function cartLineCount(items: CartItem[]): number {
  return items.length;
}

/** Cart subtotal in ৳. */
export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + itemTotal(item), 0);
}

/** Smallest quantity a mode can start at (never below 1 when stock allows). */
function clampQuantity(quantity: number, item: CartItem): number {
  const max = maxQuantity(item);
  if (max < 1) return 1;
  return Math.min(Math.max(1, quantity), max);
}

/**
 * Switches a line between modes while preserving the piece count where the
 * new mode allows it (13 pcs → 1 Strip (10 pcs)). Callers should toast the
 * resulting `itemLabel` so the user sees any rounding.
 */
export function convertItemMode(item: CartItem, mode: CartMode): CartItem {
  if (mode === item.mode) return item;

  const target: CartItem = { ...item, mode };
  const pieces = itemUnits(item);
  const desired =
    mode === 'strip' ? Math.round(pieces / unitsPerStrip(item.medicine)) : pieces;

  return { ...target, quantity: clampQuantity(desired, target) };
}

/**
 * Adds one unit of `medicine` in `mode`, merging with an existing line (and
 * converting its mode) when the same medicine is already in the cart.
 * Returns `null` when there is not enough stock left.
 */
export function addMedicineToCart(
  items: CartItem[],
  medicine: CartMedicine,
  mode: CartMode
): CartItem[] | null {
  const step: CartItem = { medicine, mode, quantity: 1 };
  if (maxQuantity(step) < 1) return null;

  const index = items.findIndex((item) => item.medicine._id === medicine._id);
  if (index === -1) return [...items, { medicine, mode, quantity: 1 }];

  const converted = convertItemMode(items[index], mode);
  const max = maxQuantity(converted);
  if (converted.quantity >= max) return null;

  const next = [...items];
  next[index] = { ...converted, quantity: converted.quantity + 1 };
  return next;
}

/** +1 step, capped by the stock available in the current mode. */
export function increaseItem(item: CartItem): CartItem {
  const max = maxQuantity(item);
  if (item.quantity >= max) return item;
  return { ...item, quantity: item.quantity + 1 };
}

/** -1 step, never below a quantity of 1. */
export function decreaseItem(item: CartItem): CartItem {
  if (item.quantity <= 1) return item;
  return { ...item, quantity: item.quantity - 1 };
}
