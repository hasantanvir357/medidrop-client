'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Inbox, RefreshCw, Search, TriangleAlert, X } from 'lucide-react';
import MedicineCard from './MedicineCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  buildCategoryOptions,
  fetchMedicines,
  SEVERITY_OPTIONS,
  type Medicine,
} from '@/lib/medicines';

type LoadState = 'loading' | 'ready' | 'error';

/** Result of one catalog fetch, keyed by the filters it was made with. */
type FetchResult =
  | { key: string; status: 'ready'; medicines: Medicine[] }
  | { key: string; status: 'error'; message: string };

/** Builds the identity of a request from the active filters. */
function buildRequestKey(
  search: string,
  category: string,
  severity: string,
  retry: number
): string {
  return `${search}|${category}|${severity}|${retry}`;
}

/** Active pill colour per severity option. */
const SEVERITY_ACTIVE_STYLES: Record<string, string> = {
  All: 'bg-sky-600 text-white',
  Low: 'bg-emerald-600 text-white',
  Medium: 'bg-amber-500 text-white',
  High: 'bg-red-600 text-white',
};

function CatalogSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="mb-3 h-5 w-2/3 rounded bg-slate-200" />
          <div className="mb-2 h-4 w-1/2 rounded bg-slate-100" />
          <div className="mb-2 h-4 w-5/6 rounded bg-slate-100" />
          <div className="mb-6 h-4 w-4/5 rounded bg-slate-100" />
          <div className="h-8 w-full rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

/**
 * The `/medicines` catalog: reads `search`, `category` and `severity` from
 * the URL (kept in sync with the navbar search bar), fetches matching
 * medicines from `GET /api/medicines` and renders the result grid.
 */
export default function MedicineCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get('search')?.trim() ?? '';
  const urlCategory = searchParams.get('category')?.trim() || 'All';
  const urlSeverity = searchParams.get('severity')?.trim() || 'All';

  const [inputValue, setInputValue] = useState(urlSearch);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const requestIdRef = useRef(0);

  // Derived: a result only counts once it matches the active filters, so a
  // filter change immediately reads as "loading" without an extra setState.
  const activeKey = buildRequestKey(urlSearch, urlCategory, urlSeverity, retryKey);
  const isCurrentResult = result !== null && result.key === activeKey;
  const loadState: LoadState = !isCurrentResult
    ? 'loading'
    : result.status === 'error'
      ? 'error'
      : 'ready';
  const medicines =
    isCurrentResult && result.status === 'ready' ? result.medicines : [];
  const errorMessage =
    isCurrentResult && result.status === 'error' ? result.message : null;

  /** Mirrors the current URL into the local input (e.g. navbar navigation). */
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setInputValue(urlSearch);
  }

  /** Writes filter changes back to the URL; `null` removes the param. */
  const updateParams = useCallback(
    (changes: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounced: keep `?search=` in sync with what the user is typing.
  useEffect(() => {
    const trimmed = inputValue.trim();
    if (trimmed === urlSearch) return;

    const timer = setTimeout(() => {
      updateParams({ search: trimmed || null });
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, urlSearch, updateParams]);

  // Fetch medicines whenever any active filter changes. Loading is derived
  // above, so setState only happens in the async response callbacks.
  useEffect(() => {
    const requestId = ++requestIdRef.current;
    const key = buildRequestKey(urlSearch, urlCategory, urlSeverity, retryKey);

    fetchMedicines({ search: urlSearch, category: urlCategory, severity: urlSeverity })
      .then((data) => {
        if (requestId !== requestIdRef.current) return; // stale response
        setResult({ key, status: 'ready', medicines: data });
        setExtraCategories((prev) => {
          const known = new Set(prev);
          for (const medicine of data) {
            if (medicine.category) known.add(medicine.category);
          }
          return known.size === prev.length ? prev : [...known];
        });
      })
      .catch((error: unknown) => {
        if (requestId !== requestIdRef.current) return;
        setResult({
          key,
          status: 'error',
          message:
            error instanceof Error ? error.message : 'Failed to load medicines',
        });
      });
  }, [urlSearch, urlCategory, urlSeverity, retryKey]);

  const categoryOptions = useMemo(() => {
    const options = buildCategoryOptions(extraCategories);
    if (urlCategory !== 'All' && !options.includes(urlCategory)) {
      options.push(urlCategory);
    }
    return options;
  }, [extraCategories, urlCategory]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed !== urlSearch) {
      updateParams({ search: trimmed || null });
    }
  };

  const handleClearSearch = () => {
    setInputValue('');
    updateParams({ search: null });
  };

  const handleCategoryChange = (category: string) => {
    updateParams({ category: category === 'All' ? null : category });
  };

  const handleSeverityChange = (severity: string) => {
    updateParams({ severity: severity === 'All' ? null : severity });
  };

  const hasActiveFilters =
    urlSearch !== '' || urlCategory !== 'All' || urlSeverity !== 'All';

  const clearAllFilters = () => {
    setInputValue('');
    updateParams({ search: null, category: null, severity: null });
  };

  return (
    <main className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Full-bleed pharmacy backdrop: soft sky→mint gradient + dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-sky-100 via-white to-emerald-50/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle_at_1px_1px,rgba(15,118,110,0.13)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Medicine Catalog
        </h1>
        <p className="mt-1 text-slate-600">
          Browse medicines from trusted manufacturers and order in a few taps.
        </p>
      </header>

      {/* Search */}
      <form role="search" onSubmit={handleSubmit} className="relative mb-5 max-w-xl">
        <Input
          type="text"
          name="catalog-medicine-search"
          aria-label="Search medicines"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Search by medicine or generic name (e.g. Napa, Paracetamol)..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-10 border-sky-200 bg-slate-50/70 pl-9 pr-9 focus-visible:ring-sky-500"
        />
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        {inputValue && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Category pills */}
      <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
        {categoryOptions.map((category) => {
          const active = category === urlCategory;
          return (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Severity pills */}
      <div
        className="mb-6 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1"
        role="group"
        aria-label="Filter by severity"
      >
        {SEVERITY_OPTIONS.map((severity) => {
          const active = severity === urlSeverity;
          return (
            <button
              key={severity}
              type="button"
              onClick={() => handleSeverityChange(severity)}
              aria-pressed={active}
              className={`rounded-md px-3 py-1 text-sm font-medium transition ${
                active
                  ? SEVERITY_ACTIVE_STYLES[severity] ?? SEVERITY_ACTIVE_STYLES.All
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {severity === 'All' ? 'All severities' : severity}
            </button>
          );
        })}
      </div>

      {/* Result count */}
      <p className="mb-4 text-sm text-slate-500" aria-live="polite">
        {loadState === 'loading'
          ? 'Loading medicines...'
          : loadState === 'error'
            ? 'Could not load medicines.'
            : `${medicines.length} medicine${medicines.length === 1 ? '' : 's'} found${
                urlSearch ? ` for “${urlSearch}”` : ''
              }`}
      </p>

      {loadState === 'loading' && <CatalogSkeleton />}

      {loadState === 'error' && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-100 bg-red-50 px-6 py-14 text-center">
          <TriangleAlert className="h-8 w-8 text-red-500" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-semibold text-red-800">
              Something went wrong
            </h2>
            <p className="mt-1 text-sm text-red-600">
              {errorMessage ?? 'Failed to load medicines. Please try again.'}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setRetryKey((key) => key + 1)}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      )}

      {loadState === 'ready' && medicines.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <Inbox className="h-8 w-8 text-slate-400" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              No medicines found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search term or clear the active filters.
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={clearAllFilters}
            >
              Clear all filters
            </Button>
          )}
        </div>
      )}

      {loadState === 'ready' && medicines.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {medicines.map((medicine) => (
            <MedicineCard key={medicine._id} medicine={medicine} />
          ))}
        </div>
      )}
    </main>
  );
}
