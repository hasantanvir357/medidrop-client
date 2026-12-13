'use client';

import React, { useEffect, useState, useCallback, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Pill, ShoppingCart, ShieldAlert, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/lib/api';
import { requireLoginWithToast } from '@/lib/authGuard';
import CartDrawer from '@/components/cart/CartDrawer';
import SearchSuggestions from '@/components/medicines/SearchSuggestions';
import { buildMedicineSuggestions } from '@/lib/medicineSearch';
import { type Medicine } from '@/lib/medicines';
import {
  addMedicineToCart,
  canSellStrip,
  cartTotal,
  cartUnits,
  convertItemMode,
  decreaseItem,
  increaseItem,
  itemLabel,
  itemUnits,
  unitsPerStrip,
  type CartItem,
  type CartMode,
} from '@/lib/cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  /** Complete catalog — feeds the typeahead with matches + same generics. */
  const [catalog, setCatalog] = useState<Medicine[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  /** Per-medicine add mode (`strip` by default), remembered while browsing. */
  const [purchaseModes, setPurchaseModes] = useState<Record<string, CartMode>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Mirrors `?search=` into the input (navbar / suggestion navigation) without
  // remounting, so the cart and active filters survive a new search. Done
  // during render — the sanctioned alternative to a setState effect.
  const [prevSearchParam, setPrevSearchParam] = useState(initialSearch);
  if (initialSearch !== prevSearchParam) {
    setPrevSearchParam(initialSearch);
    setSearchTerm(initialSearch);
  }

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

  // One-time full-catalog fetch: the typeahead must see every medicine so it
  // can offer সমগোত্রীয় ওষুধ (same generic) alternatives, not just matches.
  useEffect(() => {
    let active = true;

    apiRequest<Medicine[]>('/api/medicines')
      .then((data) => {
        if (active) setCatalog(extractMedicines(data));
      })
      .catch(() => {
        if (active) setCatalog([]);
      });

    return () => {
      active = false;
    };
  }, []);

  // Dismiss the suggestion dropdown on any click outside the search field.
  useEffect(() => {
    if (!searchFocused) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!searchWrapRef.current?.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [searchFocused]);

  const trimmedSearch = searchTerm.trim();
  const suggestions = useMemo(
    () => buildMedicineSuggestions(trimmedSearch, catalog),
    [trimmedSearch, catalog]
  );
  const suggestionsOpen =
    searchFocused && trimmedSearch.length > 0 && suggestions.length > 0;

  const submitSearch = () => {
    setSearchFocused(false);
    const trimmed = searchTerm.trim();
    router.push(trimmed ? `/medicines?search=${encodeURIComponent(trimmed)}` : '/medicines');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch();
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedSeverity('All');
    setSearchFocused(false);
    router.push('/medicines');
  };

  /** Picks a suggestion: fills the box and runs a normal catalog search. */
  const handleSelectSuggestion = (medicine: Medicine) => {
    setSearchTerm(medicine.name);
    setSearchFocused(false);
    router.push(`/medicines?search=${encodeURIComponent(medicine.name)}`);
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') setSearchFocused(false);
  };

  /** Total pieces in the cart — what gets deducted from stock on order. */
  const cartCount = cartUnits(cartItems);

  /** Mode used when adding this medicine (Strip unless picked otherwise). */
  const modeFor = (medicineId: string): CartMode => purchaseModes[medicineId] ?? 'strip';

  const handleModeSelect = (medicineId: string, mode: CartMode) => {
    setPurchaseModes((prev) => ({ ...prev, [medicineId]: mode }));
  };

  const handleAddToCart = (medicine: Medicine, mode: CartMode) => {
    const next = addMedicineToCart(cartItems, medicine, mode);
    if (!next) {
      toast.error('স্টক সীমিত', {
        description: `${medicine.name} আর যোগ করা যাচ্ছে না — পর্যাপ্ত স্টক নেই।`,
      });
      return;
    }

    setCartItems(next);
    const line = next.find((item) => item.medicine._id === medicine._id);
    toast.success(`${medicine.name} added to cart`, {
      description: line ? itemLabel(line) : undefined,
    });
  };

  const handleIncreaseQuantity = (medicineId: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.medicine._id === medicineId ? increaseItem(item) : item))
    );
  };

  const handleDecreaseQuantity = (medicineId: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.medicine._id === medicineId ? decreaseItem(item) : item))
    );
  };

  const handleModeChange = (medicineId: string, mode: CartMode) => {
    const current = cartItems.find((item) => item.medicine._id === medicineId);
    if (!current) return;

    const converted = convertItemMode(current, mode);
    setCartItems((prev) =>
      prev.map((item) => (item.medicine._id === medicineId ? converted : item))
    );

    if (converted.quantity !== current.quantity) {
      toast.info(`${current.medicine.name} → ${itemLabel(converted)}`, {
        description: 'কার্টের পরিমাণ নতুন মোড অনুযায়ী মানানসই করা হয়েছে।',
      });
    }
  };

  const handleRemoveFromCart = (medicineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.medicine._id !== medicineId));
  };

  /**
   * Reflects a placed order in the visible stock: backend-returned stock
   * wins, otherwise the sold quantities are subtracted locally. Strips are
   * expanded to pieces (`stripCount * unitsPerStrip`) before subtracting.
   */
  const applyOrderStock = (payload: unknown, ordered: CartItem[]) => {
    const serverStock = extractServerStock(payload);
    const soldById = new Map(ordered.map((item) => [item.medicine._id, itemUnits(item)]));

    const applyToList = (list: Medicine[]) =>
      list.map((medicine) => {
        const override = serverStock.get(medicine._id);
        if (override !== undefined) return { ...medicine, stock: override };
        const sold = soldById.get(medicine._id);
        if (sold) return { ...medicine, stock: Math.max(0, medicine.stock - sold) };
        return medicine;
      });

    setMedicines((prev) => applyToList(prev));
    // Keeps the typeahead's live `Stock: X` chips in sync as well.
    setCatalog((prev) => applyToList(prev));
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
          // Stock is counted in pieces; strips are expanded here.
          quantity: itemUnits(item),
          price: item.medicine.price,
          mode: item.mode,
          stripCount: item.mode === 'strip' ? item.quantity : undefined,
          unitsPerStrip: unitsPerStrip(item.medicine),
        })),
      };

      const response = await apiRequest<unknown>('/api/orders', 'POST', payload, token);
      applyOrderStock(response, ordered);

      const total = cartTotal(ordered);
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
          <div ref={searchWrapRef} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              name="medicines-page-search"
              role="combobox"
              aria-expanded={suggestionsOpen}
              aria-controls="medicines-search-suggestions"
              aria-autocomplete="list"
              aria-label="Search medicines by name or generic"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Search by medicine name or generic (e.g. Napa, Sergel, Comet)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={handleSearchKeyDown}
              className="border-sky-200 pl-9 focus-visible:ring-sky-500"
            />
            {suggestionsOpen && (
              <SearchSuggestions
                id="medicines-search-suggestions"
                query={searchTerm}
                suggestions={suggestions}
                onSelect={handleSelectSuggestion}
                onSeeAll={submitSearch}
              />
            )}
          </div>
          <Button type="submit" className="bg-sky-600 text-white hover:bg-sky-700">
            Search
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart, ${cartCount} pcs available to order`}
            title={`Cart · ${cartCount} pcs`}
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
            const ups = unitsPerStrip(med);
            const mode = modeFor(med._id);
            const stripAvailable = canSellStrip(med);
            const canAdd = mode === 'strip' ? stripAvailable : inStock;
            const addLabel = !canAdd
              ? mode === 'strip' && inStock
                ? `Need ${ups} pcs for one strip`
                : 'Out of Stock'
              : mode === 'strip'
                ? `Add 1 Strip (${ups} pcs)`
                : 'Add 1 pcs';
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

                <CardFooter className="flex flex-col gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <span className="block text-xs text-slate-500">Unit Price</span>
                      <span className="text-xl font-bold text-emerald-700">৳{med.price}</span>
                    </div>
                    <div
                      role="group"
                      aria-label={`Purchase mode for ${med.name}`}
                      className="inline-flex rounded-lg border border-sky-200 bg-sky-50/60 p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={mode === 'strip'}
                        onClick={() => handleModeSelect(med._id, 'strip')}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                          mode === 'strip'
                            ? 'bg-white text-sky-700 shadow-xs'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Strip
                      </button>
                      <button
                        type="button"
                        aria-pressed={mode === 'quantity'}
                        onClick={() => handleModeSelect(med._id, 'quantity')}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                          mode === 'quantity'
                            ? 'bg-white text-sky-700 shadow-xs'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Quantity
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-500">
                    {mode === 'strip'
                      ? `1 Strip = ${ups} pcs · each strip takes ${ups} pcs out of stock`
                      : 'Sold per piece — the exact pcs are taken out of stock'}
                  </p>

                  <Button
                    disabled={!canAdd}
                    onClick={() => handleAddToCart(med, mode)}
                    className="w-full gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>{addLabel}</span>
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
        onModeChange={handleModeChange}
        onRemove={handleRemoveFromCart}
        onPlaceOrder={() => void handlePlaceOrder()}
      />
    </main>
  );
}

function MedicinesContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  return <MedicinesCatalogInner initialSearch={initialSearch} />;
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
