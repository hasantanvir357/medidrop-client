'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { buildMedicineSearchUrl } from './nav-config';

type MedicineSearchProps = {
  query: string;
  onQueryChange: (value: string) => void;
  /** Called with the trimmed query after a successful submit. */
  onSubmit: (query: string) => void;
  /**
   * Unique input name per instance, so the browser never mixes up (or
   * suggests) previously typed searches between the desktop and mobile bars.
   */
  name?: string;
  placeholder?: string;
  className?: string;
};

/**
 * The medicine search box. Used once on desktop and once inside the mobile
 * drawer, so the behaviour stays identical in both places.
 */
export default function MedicineSearch({
  query,
  onQueryChange,
  onSubmit,
  name = 'navbar-medicine-search',
  placeholder = 'Search medicines (e.g. Napa, Sergel)...',
  className = '',
}: MedicineSearchProps) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) return;
    onSubmit(query.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative items-center ${className}`}
    >
      <Input
        type="text"
        name={name}
        aria-label="Search medicines"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="border-sky-200 bg-slate-50/70 pr-9 focus-visible:ring-sky-500"
      />
      <button
        type="submit"
        aria-label="Search medicine"
        className="absolute right-2.5 text-slate-400 hover:text-sky-600"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}

/** Exported so callers never build the search URL by hand. */
export { buildMedicineSearchUrl };
