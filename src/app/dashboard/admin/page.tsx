'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Users, BarChart3, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { normalizeRole, requireLoginWithToast, type SessionUser } from '@/lib/authGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      const currentUser = await requireLoginWithToast(router, '/dashboard/admin');
      if (!active) return;

      if (!currentUser) {
        setLoading(false);
        return;
      }

      if (normalizeRole(currentUser.role) !== 'admin') {
        toast.error('শুধুমাত্র অ্যাডমিন এই ড্যাশবোর্ডে প্রবেশ করতে পারবেন');
        router.replace('/dashboard/user');
        return;
      }

      setUser(currentUser);
      setLoading(false);
    }

    void verifyAdmin();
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
      <div className="mb-8 rounded-2xl border border-sky-100 bg-white p-6 shadow-2xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          <Crown className="h-3.5 w-3.5" />
          <span>Admin Dashboard</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">MediDrop অ্যাডমিন কন্ট্রোল প্যানেল</h1>
        <p className="text-sm text-slate-600">
          সম্পূর্ণ প্ল্যাটফর্মের সামারি, ইউজার/মডারেটর রোল এবং ডাটা অ্যানালিটিক্স এখান থেকে নিয়ন্ত্রিত হবে।
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="border-sky-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">ইউজার ও রোল নিয়ন্ত্রণ</CardTitle>
            <Users className="h-5 w-5 text-sky-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">ইউজার, মডারেটর ও অ্যাডমিন রোল ব্যবস্থাপনা এখানে যুক্ত করা হবে।</p>
          </CardContent>
        </Card>

        <Card className="border-sky-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Aggregation অ্যানালিটিক্স</CardTitle>
            <BarChart3 className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              MongoDB Aggregation Pipeline-এর মাধ্যমে অর্ডার ও অ্যাপয়েন্টমেন্ট রিপোর্ট এখানে দেখানো হবে।
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
