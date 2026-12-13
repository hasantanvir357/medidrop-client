import type { Medicine } from './medicines';

export type MedicineSuggestion = {
  medicine: Medicine;
  /** True when it only matches via a shared generic (সমগোত্রীয় ওষুধ). */
  related: boolean;
};

/** Lowercased haystack match used by the typeahead. */
function matches(medicine: Medicine, query: string): boolean {
  return (
    medicine.name.toLowerCase().includes(query) ||
    medicine.genericName.toLowerCase().includes(query)
  );
}

/** Prefix matches on the brand name rank above infix and generic matches. */
function rank(medicine: Medicine, query: string): number {
  const name = medicine.name.toLowerCase();
  const generic = medicine.genericName.toLowerCase();
  if (name.startsWith(query)) return 0;
  if (name.includes(query)) return 1;
  if (generic.startsWith(query)) return 2;
  return 3;
}

/**
 * Builds the `/medicines` typeahead list: direct brand/generic matches first,
 * then every other medicine sharing one of those generic names so shoppers
 * can spot `সমগোত্রীয় ওষুধ` alternatives with their live price and stock.
 */
export function buildMedicineSuggestions(
  query: string,
  catalog: Medicine[],
  limit = 8
): MedicineSuggestion[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const direct = catalog.filter((medicine) => matches(medicine, normalized));
  direct.sort(
    (a, b) => rank(a, normalized) - rank(b, normalized) || a.name.localeCompare(b.name)
  );

  const directIds = new Set(direct.map((medicine) => medicine._id));
  const generics = new Set(
    direct
      .map((medicine) => medicine.genericName.trim().toLowerCase())
      .filter((generic) => generic.length > 0)
  );

  const related = catalog
    .filter(
      (medicine) =>
        !directIds.has(medicine._id) &&
        generics.has(medicine.genericName.trim().toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return [...direct, ...related]
    .slice(0, limit)
    .map((medicine) => ({ medicine, related: !directIds.has(medicine._id) }));
}
