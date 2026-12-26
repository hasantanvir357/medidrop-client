'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, LayoutDashboard, LogOut, Pill } from 'lucide-react';
import { toast } from 'sonner';
import { useSession, signOut } from '@/lib/auth-client';
import { getDashboardPathByRole } from '@/lib/authGuard';
import { Button, buttonVariants } from '@/components/ui/button';

interface NavbarProps {
  cartCount?: number;
}

interface SessionUser {
  name?: string;
  email?: string;
  role?: string;
}

export default function Navbar({ cartCount = 0 }: NavbarProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user as SessionUser | undefined;

  const dashboardHref = getDashboardPathByRole(user?.role);

  const handleLogout = async () => {
    await signOut();
    toast.success('লগআউট সম্পন্ন হয়েছে');
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
            <Pill className="h-5 w-5" />
          </span>
          <span>MediDrop</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium text-slate-700">
          <Link href="/medicines" className="hover:text-sky-700">
            Medicines
          </Link>
          <Link href="/consultants" className="hover:text-sky-700">
            Consultants
          </Link>
          <Link href="/medicines" className="relative inline-flex items-center gap-1 hover:text-sky-700">
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isPending ? null : user ? (
            <>
              <Link
                href={dashboardHref}
                className={buttonVariants({ variant: 'outline', size: 'sm', className: 'gap-1.5 border-sky-200' })}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void handleLogout()}
                className="gap-1.5 text-rose-700 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Sign In
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ size: 'sm', className: 'bg-sky-600 text-white hover:bg-sky-700' })}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
