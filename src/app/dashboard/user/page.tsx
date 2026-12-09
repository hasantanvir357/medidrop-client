'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, CalendarCheck, UserCheck, Loader2 } from 'lucide-react';
import { requireLoginWithToast, type SessionUser } from '@/lib/authGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function UserDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const currentUser = await requireLoginWithToast(router, '/dashboard/user');
      if (!active) return;

      setUser(currentUser);
      setLoading(false);
    }

    void loadUser();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl border border-sky-100 bg-white p-6 shadow-2xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>User Dashboard</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">স্বাগতম, {user.name || user.email}</h1>
        <p className="text-sm text-slate-600">
          এখান থেকে আপনার মেডিসিন অর্ডার এবং কনসালট্যান্ট অ্যাপয়েন্টমেন্টের তথ্য দেখতে পারবেন।
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="border-sky-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">আমার মেডিসিন অর্ডার</CardTitle>
            <Package className="h-5 w-5 text-sky-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">আপনার করা ওষুধের অর্ডার এবং স্ট্যাটাস সামারি এখানে যুক্ত করা হবে।</p>
          </CardContent>
        </Card>

        <Card className="border-sky-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">আমার অ্যাপয়েন্টমেন্ট</CardTitle>
            <CalendarCheck className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">বুক করা কনসালট্যান্ট অ্যাপয়েন্টমেন্টগুলোর তালিকা এখানে দেখা যাবে।</p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
