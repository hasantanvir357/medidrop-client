'use client';

import { ChevronRight, Pill, Search } from 'lucide-react';
import type { MedicineSuggestion } from '@/lib/medicineSearch';
import type { Medicine } from '@/lib/medicines';

type SearchSuggestionsProps = {
  /** Ties the list back to the search input via `aria-controls`. */
  id: string;
  query: string;
  suggestions: MedicineSuggestion[];
  onSelect: (medicine: Medicine) => void;
  onSeeAll: () => void;
};

/** Live stock chip colour: out of stock, low stock or healthy. */
function stockChip(stock: number) {
  if (stock <= 0) return 'bg-rose-50 text-rose-700 border-rose-200';
  if (stock <= 10) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

/**
 * Typeahead dropdown for the `/medicines` search bar: direct name/generic
 * matches followed by `সমগোত্রীয় ওষুধ` (same generic) alternatives, each
 * showing name, generic, ৳ price and live available stock.
 */
export default function SearchSuggestions({
  id,
  query,
  suggestions,
  onSelect,
  onSeeAll,
}: SearchSuggestionsProps) {
  if (suggestions.length === 0) return null;

  const firstRelatedIndex = suggestions.findIndex((suggestion) => suggestion.related);

  return (
    <div
      id={id}
      role="listbox"
      aria-label="Medicine suggestions"
      className="absolute inset-x-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-sky-100 bg-white shadow-xl shadow-sky-200/50"
    >
      <ul className="max-h-80 overflow-y-auto py-1">
        {suggestions.map((suggestion, index) => {
          const { medicine, related } = suggestion;
          const showRelatedDivider = related && index === firstRelatedIndex;

          return (
            <li key={`${medicine._id}-${related ? 'related' : 'direct'}`}>
              {showRelatedDivider && (
                <div className="flex items-center gap-2 border-t border-sky-100 bg-sky-50/70 px-3 py-1.5">
                  <Pill className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                    সমগোত্রীয় ওষুধ · Same generic
                  </span>
                </div>
              )}
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(medicine)}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {medicine.name}
                    {medicine.strength && (
                      <span className="ml-1 font-normal text-slate-500">
                        ({medicine.strength})
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    Generic: {medicine.genericName || '—'}
                  </span>
                </span>

                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-sm font-bold text-emerald-700">
                    ৳{medicine.price}
                  </span>
                  <span
                    className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${stockChip(
                      medicine.stock
                    )}`}
                  >
                    Stock: {medicine.stock}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onSeeAll}
        className="flex w-full items-center justify-center gap-1.5 border-t border-sky-100 bg-sky-50/60 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate">See all results for “{query.trim()}”</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
