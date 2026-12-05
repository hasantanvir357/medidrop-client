/**
 * Single source of truth for the navbar content.
 * The desktop and the mobile menus both read from here, so a link added once
 * shows up in both places automatically.
 */

export type NavUser = {
  name: string;
  role: string;
} | null;

export type NavLink = {
  label: string;
  href: string;
};

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Medicines', href: '/medicines' },
  { label: 'Consultants', href: '/consultants' },
  { label: 'Contact', href: '/#contact' },
];

/** Builds the medicines page URL for a search box value. */
export function buildMedicineSearchUrl(query: string): string {
  return `/medicines?search=${encodeURIComponent(query.trim())}`;
}
