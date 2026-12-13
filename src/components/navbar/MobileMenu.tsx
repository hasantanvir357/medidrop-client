'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import MedicineSearch from './MedicineSearch';
import NavLinks from './NavLinks';
import type { NavUser } from './nav-config';

type MobileMenuProps = {
  open: boolean;
  user: NavUser;
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (query: string) => void;
  onLogout: () => void;
  onClose: () => void;
};

/** Collapsible drawer shown below the navbar on small screens. */
export default function MobileMenu({
  open,
  user,
  query,
  onQueryChange,
  onSearch,
  onLogout,
  onClose,
}: MobileMenuProps) {
  const router = useRouter();

  if (!open) return null;

  const handleSearch = (searchQuery: string) => {
    onSearch(searchQuery);
    onClose();
  };

  const goTo = (path: string) => {
    onClose();
    router.push(path);
  };

  return (
    <div className="border-t border-sky-100 bg-white px-4 py-4 md:hidden">
      <div className="space-y-4">
        <MedicineSearch
          query={query}
          onQueryChange={onQueryChange}
          onSubmit={handleSearch}
          name="mobile-medicine-search"
          placeholder="Search medicines..."
          className="flex w-full border-sky-200"
        />

        <NavLinks
          onNavigate={onClose}
          className="flex flex-col gap-0"
          linkClassName="block py-1.5"
        />

        <div className="space-y-2 border-t border-slate-100 pt-3">
          {user ? (
            <>
              <Link
                href="/dashboard/profile"
                onClick={onClose}
                className="block py-1 text-sm font-medium text-slate-700 hover:text-sky-600"
              >
                Profile
              </Link>
              <Link
                href="/dashboard"
                onClick={onClose}
                className="block py-1 text-sm font-medium text-slate-700 hover:text-sky-600"
              >
                Dashboard
              </Link>
              <Button variant="destructive" size="sm" onClick={onLogout} className="mt-1 w-full">
                Logout
              </Button>
            </>
          ) : (
            <div className="flex gap-2">
              <Button onClick={() => goTo('/login')} className="flex-1 bg-sky-600 hover:bg-sky-700">
                Sign In
              </Button>
              <Button
                onClick={() => goTo('/register')}
                variant="outline"
                className="flex-1 border-sky-200"
              >
                Sign Up
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
