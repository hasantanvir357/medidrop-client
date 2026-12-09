'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { normalizeRole, requireLoginWithToast, type SessionUser } from '@/lib/authGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ModeratorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function verifyModerator() {
      const currentUser = await requireLoginWithToast(router, '/dashboard/moderator');
      if (!active) return;

      if (!currentUser) {
        setLoading(false);
        return;
      }

      const role = normalizeRole(currentUser.role);
      if (role !== 'moderator' && role !== 'admin') {
        toast.error('শুধুমাত্র মডারেটর বা অ্যাডমিন এই ড্যাশবোর্ডে প্রবেশ করতে পারবেন');
        router.replace('/dashboard/user');
        return;
      }

      setUser(currentUser);
      setLoading(false);
    }

    void verifyModerator();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-2xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Moderator Dashboard</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">অর্ডার ও অ্যাপয়েন্টমেন্ট তদারকি প্যানেল</h1>
        <p className="text-sm text-slate-600">
          অর্ডার স্ট্যাটাস এবং অ্যাপয়েন্টমেন্ট যাচাইয়ের কাজ এখান থেকে পরিচালিত হবে।
        </p>
      </div>

      <Card className="border-sky-100">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-semibold">মডারেটর কার্যক্রম</CardTitle>
          <ClipboardList className="h-5 w-5 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600">
            ইউজারদের অর্ডার ও অ্যাপয়েন্টমেন্ট তালিকা এবং আপডেট অপশন এখানে যুক্ত করা হবে।
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
