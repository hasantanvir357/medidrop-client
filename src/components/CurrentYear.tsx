/**
 * Read once when this module is loaded (not during render), so Next.js can
 * safely prerender the page. Update happens automatically on each server start.
 */
const COPYRIGHT_YEAR = new Date().getFullYear();

export default function CurrentYear() {
  return <>{COPYRIGHT_YEAR}</>;
}
