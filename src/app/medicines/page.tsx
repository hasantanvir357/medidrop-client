'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Pill, ShoppingCart, ShieldAlert, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/lib/api';
import { requireLoginWithToast } from '@/lib/authGuard';
import CartDrawer, { type CartItem } from '@/components/cart/CartDrawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Medicine {
  _id: string;
  name: string;
  genericName: string;
  category: string;
  severityLevel?: 'Low' | 'Medium' | 'High' | string;
  manufacturer: string;
  dosageForm?: string;
  strength?: string;
  price: number;
  stock: number;
  requiresPrescription?: boolean;
  description?: string;
}

interface MedicinesResponse {
  medicines?: Medicine[];
  data?: Medicine[];
}

const CATEGORIES = [
  'All',
  'Fever',
  'Blood Pressure',
  'Diabetes',
  'Jaundice',
  'Injection',
  'Gastric',
  'Antibiotic',
  'Allergy & Cold',
  'Heart & Lipid',
  'Vitamins',
];

const SEVERITIES = ['All', 'Low', 'Medium', 'High'] as const;

function getSeverityBadgeClass(severity?: string) {
  switch (severity) {
    case 'High':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    case 'Medium':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    default:
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  }
}

/**
 * Collects `{ medicineId: stock }` overrides from an order response, so the
 * list can show backend-returned stock verbatim. Accepts `medicines`,
 * `updatedStock` or `stock` — as an array of entries or a plain id→stock
 * map — either at the top level or nested under `data`.
 */
function extractServerStock(payload: unknown): Map<string, number> {
  const stockById = new Map<string, number>();
  if (!payload || typeof payload !== 'object') return stockById;

  const record = payload as Record<string, unknown>;
  const containers: unknown[] = [record.medicines, record.updatedStock, record.stock];
  const nested = record.data;
  if (nested && typeof nested === 'object') {
    const nestedRecord = nested as Record<string, unknown>;
    containers.push(nestedRecord.medicines, nestedRecord.updatedStock, nestedRecord.stock);
  }

  const readId = (entry: Record<string, unknown>): string | null => {
    for (const key of ['_id', 'id', 'medicine', 'medicineId'] as const) {
      const value = entry[key];
      if (typeof value === 'string') return value;
    }
    return null;
  };

  for (const container of containers) {
    if (Array.isArray(container)) {
      for (const entry of container) {
        if (!entry || typeof entry !== 'object') continue;
        const item = entry as Record<string, unknown>;
        const id = readId(item);
        if (id && typeof item.stock === 'number') {
          stockById.set(id, item.stock);
        }
      }
    } else if (container && typeof container === 'object') {
      for (const [id, value] of Object.entries(container)) {
        if (typeof value === 'number') stockById.set(id, value);
      }
    }
  }

  return stockById;
}

function extractMedicines(payload: unknown): Medicine[] {
  if (Array.isArray(payload)) {
    return payload as Medicine[];
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as MedicinesResponse;
    if (Array.isArray(obj.medicines)) return obj.medicines;
    if (Array.isArray(obj.data)) return obj.data;
  }
  return [];
}

function MedicinesCatalogInner({ initialSearch }: { initialSearch: string }) {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) {
        params.set('search', searchTerm.trim());
      }
      if (selectedCategory !== 'All') {
        params.set('category', selectedCategory);
      }
      if (selectedSeverity !== 'All') {
        params.set('severity', selectedSeverity.toLowerCase());
      }

      const queryString = params.toString();
      const endpoint = queryString ? `/api/medicines?${queryString}` : '/api/medicines';

      const data = await apiRequest(endpoint);
      setMedicines(extractMedicines(data));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load medicines';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory, selectedSeverity]);

  useEffect(() => {
    // Debounced so each keystroke doesn't fire its own request.
    const timeoutId = window.setTimeout(() => {
      void fetchMedicines();
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [fetchMedicines]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    router.push(trimmed ? `/medicines?search=${encodeURIComponent(trimmed)}` : '/medicines');
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedSeverity('All');
    router.push('/medicines');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (medicine: Medicine) => {
    if (medicine.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.medicine._id === medicine._id);
      if (existing) {
        const nextQuantity = Math.min(existing.quantity + 1, medicine.stock);
        if (nextQuantity === existing.quantity) return prev;
        return prev.map((item) =>
          item.medicine._id === medicine._id ? { ...item, quantity: nextQuantity } : item
        );
      }
      return [...prev, { medicine, quantity: 1 }];
    });
    toast.success(`${medicine.name} added to cart`);
  };

  const handleIncreaseQuantity = (medicineId: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.medicine._id === medicineId
          ? { ...item, quantity: Math.min(item.quantity + 1, item.medicine.stock) }
          : item
      )
    );
  };

  const handleDecreaseQuantity = (medicineId: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.medicine._id === medicineId
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item
      )
    );
  };

  const handleRemoveFromCart = (medicineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.medicine._id !== medicineId));
  };

  /**
   * Reflects a placed order in the visible stock: backend-returned stock
   * wins, otherwise the sold quantities are subtracted locally.
   */
  const applyOrderStock = (payload: unknown, ordered: CartItem[]) => {
    const serverStock = extractServerStock(payload);
    const soldById = new Map(ordered.map((item) => [item.medicine._id, item.quantity]));

    setMedicines((prev) =>
      prev.map((medicine) => {
        const override = serverStock.get(medicine._id);
        if (override !== undefined) return { ...medicine, stock: override };
        const sold = soldById.get(medicine._id);
        if (sold) return { ...medicine, stock: Math.max(0, medicine.stock - sold) };
        return medicine;
      })
    );
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || placingOrder) return;

    setPlacingOrder(true);
    try {
      const user = await requireLoginWithToast(router, '/medicines');
      if (!user) return;

      const ordered = cartItems;
      const token = window.localStorage.getItem('token') ?? undefined;
      const payload = {
        items: ordered.map((item) => ({
          medicine: item.medicine._id,
          quantity: item.quantity,
          price: item.medicine.price,
        })),
      };

      const response = await apiRequest<unknown>('/api/orders', 'POST', payload, token);
      applyOrderStock(response, ordered);

      const total = ordered.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0);
      setCartItems([]);
      setCartOpen(false);
      toast.success('অর্ডার সফল হয়েছে', {
        description: `মোট ৳${total.toFixed(2)} — আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।`,
      });
    } catch (err) {
      toast.error('Could not place order', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setPlacingOrder(false);
    }
  };

  const hasActiveFilters = Boolean(searchTerm.trim()) || selectedCategory !== 'All' || selectedSeverity !== 'All';

  return (
    <main className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Full-bleed pharmacy backdrop: soft sky→mint gradient + dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-sky-100 via-white to-emerald-50/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle_at_1px_1px,rgba(15,118,110,0.13)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          <Pill className="h-3.5 w-3.5 text-emerald-600" />
          <span>MediDrop Pharmacy Catalog</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Find & Order Essential Medicines</h1>
        <p className="text-sm text-slate-600">
          Search by brand or generic name, filter by condition category or level, and prepare your order.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="mb-8 space-y-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs sm:p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              name="medicines-search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search by medicine name or generic (e.g. Napa, Sergel, Comet)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-sky-200 pl-9 focus-visible:ring-sky-500"
            />
          </div>
          <Button type="submit" className="bg-sky-600 text-white hover:bg-sky-700">
            Search
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="relative border-sky-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-700"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold leading-none text-white">
                {cartCount}
              </span>
            )}
          </Button>
          {hasActiveFilters && (
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset
            </Button>
          )}
        </form>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Severity Level Filter */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="mr-1 text-xs font-medium text-slate-500">Care / Dose Level:</span>
          {SEVERITIES.map((level) => {
            const active = selectedSeverity === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedSeverity(level)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700'
                }`}
              >
                {level}
              </button>
            );
          })}
          {!loading && !error && (
            <span className="ml-auto text-xs text-slate-500">
              Showing <strong className="text-slate-800">{medicines.length}</strong> medicines
            </span>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="mb-3 h-8 w-8 animate-spin text-sky-600" />
          <p className="text-sm">Loading medicines from MediDrop...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
          <p className="font-medium">Could not load medicines</p>
          <p className="mt-1 text-sm">{error}</p>
          <Button
            onClick={() => void fetchMedicines()}
            variant="outline"
            className="mt-4 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
          >
            Try Again
          </Button>
        </div>
      ) : medicines.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-800">No medicines found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another medicine name or clear your active category/level filters.
          </p>
          {hasActiveFilters && (
            <Button onClick={handleReset} variant="outline" className="mt-4">
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((med) => {
            const inStock = med.stock > 0;
            return (
              <Card
                key={med._id}
                className="flex flex-col justify-between border-sky-200 bg-white shadow-2xs transition hover:border-sky-300 hover:shadow-md"
              >
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className="border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-50">
                        {med.category}
                      </Badge>
                      {med.severityLevel && (
                        <Badge variant="outline" className={getSeverityBadgeClass(med.severityLevel)}>
                          {med.severityLevel}
                        </Badge>
                      )}
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        inStock
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700'
                      }
                    >
                      {inStock ? `In Stock (${med.stock})` : 'Out of Stock'}
                    </Badge>
                  </div>

                  <CardTitle className="text-lg font-bold text-slate-900">
                    {med.name}{' '}
                    {med.strength && <span className="text-sm font-normal text-slate-500">({med.strength})</span>}
                  </CardTitle>

                  <p className="text-xs font-medium text-slate-500">
                    Generic: <span className="text-slate-700">{med.genericName}</span>
                    {med.dosageForm ? ` • ${med.dosageForm}` : ''}
                  </p>
                  <p className="text-xs text-slate-500">Manufacturer: {med.manufacturer}</p>
                </CardHeader>

                <CardContent className="space-y-3">
                  {med.description && <p className="line-clamp-2 text-sm text-slate-600">{med.description}</p>}
                  {med.requiresPrescription && (
                    <div className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>Prescription recommended</span>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="block text-xs text-slate-500">Unit Price</span>
                    <span className="text-xl font-bold text-emerald-700">৳{med.price}</span>
                  </div>
                  <Button
                    disabled={!inStock}
                    onClick={() => handleAddToCart(med)}
                    className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        placingOrder={placingOrder}
        onClose={() => setCartOpen(false)}
        onIncrease={handleIncreaseQuantity}
        onDecrease={handleDecreaseQuantity}
        onRemove={handleRemoveFromCart}
        onPlaceOrder={() => void handlePlaceOrder()}
      />
    </main>
  );
}

function MedicinesContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  return <MedicinesCatalogInner key={initialSearch} initialSearch={initialSearch} />;
}

export default function MedicinesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
        </div>
      }
    >
      <MedicinesContent />
    </Suspense>
  );
}
