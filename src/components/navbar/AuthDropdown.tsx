'use client';

import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  User,
  UserCircle,
  UserPlus,
} from 'lucide-react';
import type { NavUser } from './nav-config';

type AuthDropdownProps = {
  user: NavUser;
  onLogout: () => void;
};

/**
 * Shows "Sign In" when logged out and the user menu (Profile / Dashboard /
 * Logout) when logged in.
 */
export default function AuthDropdown({ user, onLogout }: AuthDropdownProps) {
  const router = useRouter();

  const goTo = (path: string) => {
    router.push(path);
  };

  return (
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
            <DropdownMenuLabel className="text-xs text-slate-500">
              Signed in as {user.role}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => goTo('/dashboard/profile')}
              className="cursor-pointer items-center gap-2"
            >
              <UserCircle className="h-4 w-4 text-sky-600" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => goTo('/dashboard')}
              className="cursor-pointer items-center gap-2"
            >
              <LayoutDashboard className="h-4 w-4 text-emerald-600" />
              <span>Dashboard</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              variant="destructive"
              className="cursor-pointer items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem
              onClick={() => goTo('/login')}
              className="cursor-pointer items-center gap-2"
            >
              <LogIn className="h-4 w-4 text-sky-600" />
              <span>Sign In</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => goTo('/register')}
              className="cursor-pointer items-center gap-2"
            >
              <UserPlus className="h-4 w-4 text-emerald-600" />
              <span>Sign Up</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
