'use client';

import { toast } from 'sonner';

export type AppRole = 'user' | 'moderator' | 'admin';

export interface SessionUser {
  id: string;
  name?: string;
  email: string;
  role?: AppRole | string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function normalizeRole(role?: string): AppRole {
  if (role === 'admin') return 'admin';
  if (role === 'moderator') return 'moderator';
  return 'user';
}

export function getDashboardPathByRole(role?: string): string {
  const normalized = normalizeRole(role);
  if (normalized === 'admin') return '/dashboard/admin';
  if (normalized === 'moderator') return '/dashboard/moderator';
  return '/dashboard/user';
}

export async function fetchCurrentUser(): Promise<SessionUser | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data?.user || null;
  } catch {
    return null;
  }
}

export async function requireLoginWithToast(
  router: { push: (url: string) => void },
  redirectTo = '/dashboard'
): Promise<SessionUser | null> {
  const user = await fetchCurrentUser();
  if (user) {
    return user;
  }

  toast.info('অনুগ্রহপূর্বক লগইন করুন', {
    description: 'মেডিসিন অর্ডার, অ্যাপয়েন্টমেন্ট বা ড্যাশবোর্ড ব্যবহার করতে আগে লগইন করুন।',
  });

  router.push(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  return null;
}
