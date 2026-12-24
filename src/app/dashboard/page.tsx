'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { getDashboardPathByRole, type SessionUser } from '@/lib/authGuard';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session || !session.user) {
      router.replace('/login?redirect=/dashboard');
      return;
    }

    const user = session.user as SessionUser;
    router.replace(getDashboardPathByRole(user.role));
  }, [session, isPending, router]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 text-slate-600">
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-sky-600" />
      <p className="text-sm font-medium">আপনার ড্যাশবোর্ড লোড হচ্ছে...</p>
    </div>
  );
}
