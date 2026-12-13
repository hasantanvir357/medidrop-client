import { apiRequest } from './api';

/** Mirrors the `Medicine` model exposed by `GET /api/medicines`. */
export type Medicine = {
  _id: string;
  name: string;
  genericName: string;
  category: string;
  severityLevel: 'Low' | 'Medium' | 'High';
  manufacturer: string;
  dosageForm?: string;
  strength?: string;
  price: number;
  stock: number;
  /** Pieces per strip; the cart expands `stripCount * unitsPerStrip`. */
  unitsPerStrip?: number;
  requiresPrescription: boolean;
  description?: string;
  image?: string;
};

export type MedicineFilters = {
  search?: string;
  category?: string;
  severity?: string;
};

/** Baseline categories shown as filter pills; extras from data are appended. */
export const STANDARD_CATEGORIES = [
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
] as const;

export const SEVERITY_OPTIONS = ['All', 'Low', 'Medium', 'High'] as const;

/**
 * Fetches medicines from the backend, passing only the filters that apply.
 * `All` (and empty values) are omitted so the API returns everything.
 */
export async function fetchMedicines(filters: MedicineFilters = {}): Promise<Medicine[]> {
  const params = new URLSearchParams();
  const search = filters.search?.trim();
  const category = filters.category?.trim();
  const severity = filters.severity?.trim();

  if (search) params.set('search', search);
  if (category && category !== 'All') params.set('category', category);
  if (severity && severity !== 'All') params.set('severity', severity);

  const query = params.toString();
  return apiRequest<Medicine[]>(`/api/medicines${query ? `?${query}` : ''}`);
}

/**
 * Builds the category pill list: the standard categories first, then any
 * extra categories discovered in the data (deduplicated, alphabetical).
 */
export function buildCategoryOptions(discovered: Iterable<string>): string[] {
  const standard: string[] = [...STANDARD_CATEGORIES];
  const known = new Set(standard);
  const extras: string[] = [];

  for (const category of discovered) {
    const trimmed = category.trim();
    if (trimmed && !known.has(trimmed)) {
      known.add(trimmed);
      extras.push(trimmed);
    }
  }

  return [...standard, ...extras.sort((a, b) => a.localeCompare(b))];
}
