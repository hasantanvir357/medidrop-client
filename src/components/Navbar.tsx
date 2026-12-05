'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, User, LogOut, LayoutDashboard, UserCircle, LogIn, UserPlus, Menu, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ডেমো ইউজার স্টেট (পরে আসল JWT/Auth থেকে আসবে)
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/medicines?search=${encodeURIComponent(searchQuery.trim())}`);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-sky-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* 1. Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-sky-500 to-emerald-500 text-white font-bold shadow-sm">
            +
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Medi<span className="text-sky-600">Drop</span>
          </span>
        </Link>

        {/* 2. Desktop Menu Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="transition hover:text-sky-600">
            Home
          </Link>
          <Link href="/medicines" className="transition hover:text-sky-600">
            Medicines
          </Link>
          <Link href="/consultants" className="transition hover:text-sky-600">
            Consultants
          </Link>
          <Link href="/#contact" className="transition hover:text-sky-600">
            Contact
          </Link>
        </nav>

        {/* 3. Medicine Search Bar (Desktop) */}
        <form onSubmit={handleSearch} className="hidden lg:flex items-center w-full max-w-xs relative">
          <Input
            type="text"
            placeholder="Search medicines (e.g. Napa, Sergel)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-9 border-sky-200 focus-visible:ring-sky-500 bg-slate-50/70"
          />
          <button
            type="submit"
            aria-label="Search medicine"
            className="absolute right-2.5 text-slate-400 hover:text-sky-600"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* 4. Auth Dropdown (Logged Out vs Logged In) */}
        <div className="hidden md:flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger>
              {user ? (
                <span className="inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50/60 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-sky-100">
                  <UserCircle className="h-4 w-4 text-sky-600" />
                  <span>{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700">
                  <User className="h-4 w-4" />
                  <span>Sign In</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </span>
              )}
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
              {user ? (
                <>
                  <DropdownMenuLabel className="text-xs text-slate-500">Signed in as {user.role}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push('/dashboard/profile')}
                    className="cursor-pointer flex items-center gap-2"
                  >
                    <UserCircle className="h-4 w-4 text-sky-600" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push('/dashboard')}
                    className="cursor-pointer flex items-center gap-2"
                  >
                    <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                    <span>Dashboard</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-red-600 focus:text-red-600 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem
                    onClick={() => router.push('/login')}
                    className="cursor-pointer flex items-center gap-2"
                  >
                    <LogIn className="h-4 w-4 text-sky-600" />
                    <span>Sign In</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push('/register')}
                    className="cursor-pointer flex items-center gap-2"
                  >
                    <UserPlus className="h-4 w-4 text-emerald-600" />
                    <span>Sign Up</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-sky-100 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Input
              type="text"
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-9 border-sky-200"
            />
            <button type="submit" className="absolute right-2.5 top-2.5 text-slate-400 hover:text-sky-600">
              <Search className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-sky-600">
              Home
            </Link>
            <Link href="/medicines" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-sky-600">
              Medicines
            </Link>
            <Link href="/consultants" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-sky-600">
              Consultants
            </Link>
            <Link href="/#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-sky-600">
              Contact
            </Link>
          </div>

          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-slate-700 py-1"
                >
                  Profile
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-slate-700 py-1"
                >
                  Dashboard
                </Link>
                <Button variant="destructive" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    router.push('/login');
                  }}
                  className="flex-1 bg-sky-600 hover:bg-sky-700"
                >
                  Sign In
                </Button>
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    router.push('/register');
                  }}
                  variant="outline"
                  className="flex-1 border-sky-200"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
