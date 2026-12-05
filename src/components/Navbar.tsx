'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { buildMedicineSearchUrl, type NavUser } from './navbar/nav-config';
import BrandLogo from './navbar/BrandLogo';
import NavLinks from './navbar/NavLinks';
import MedicineSearch from './navbar/MedicineSearch';
import AuthDropdown from './navbar/AuthDropdown';
import MobileMenu from './navbar/MobileMenu';

/**
 * Site header: logo, links, medicine search and the auth menu.
 * All state lives here and is passed down to the small presentational pieces
 * in `src/components/navbar/`.
 */
export default function Navbar() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Demo auth state (later replaced by a real JWT/auth lookup).
  const [user] = useState<NavUser>(null);

  const handleSearch = (query: string) => {
    if (!query.trim()) return;
    router.push(buildMedicineSearchUrl(query));
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-sky-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop links */}
        <NavLinks className="hidden md:flex" />

        {/* Desktop medicine search */}
        <MedicineSearch
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onSubmit={handleSearch}
          className="hidden w-full max-w-xs lg:flex"
        />

        {/* Desktop auth menu */}
        <div className="hidden items-center gap-2 md:flex">
          <AuthDropdown user={user} onLogout={handleLogout} />
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <MobileMenu
        open={mobileMenuOpen}
        user={user}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onSearch={handleSearch}
        onLogout={() => {
          handleLogout();
          setMobileMenuOpen(false);
        }}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}
