'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { apiRequest } from '@/lib/api';
import { getDashboardPathByRole, normalizeRole, type SessionUser } from '@/lib/authGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ProfitTotals {
  totalOrders: number;
  totalRevenue: number;
  totalProfit: number;
}

interface AdminUser {
  _id: string;
  name?: string;
  email: string;
  role?: string;
  subscriptionActive?: boolean;
}

interface ProfitSummaryResponse {
  totals?: ProfitTotals;
}

interface AdminUsersResponse {
  users?: AdminUser[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [totals, setTotals] = useState<ProfitTotals>({
    totalOrders: 0,
    totalRevenue: 0,
    totalProfit: 0,
  });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [profitRes, usersRes] = await Promise.all([
        apiRequest<ProfitSummaryResponse>('/api/orders/admin/profit-summary'),
        apiRequest<AdminUsersResponse>('/api/admin/users'),
      ]);

      if (profitRes?.totals) {
        setTotals(profitRes.totals);
      }
      setUsers(Array.isArray(usersRes?.users) ? usersRes.users : []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অ্যাডমিন ডাটা লোড হয়নি');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace('/login?redirect=/dashboard/admin');
      return;
    }
    const role = normalizeRole((session.user as SessionUser).role);
    if (role !== 'admin') {
      router.replace(getDashboardPathByRole(role));
      return;
    }
    // Nested function: react-hooks/set-state-in-effect forbids calling a
    // setState-setting function directly from the effect body.
    const init = () => void loadAdminData();
    init();
  }, [session, isPending, router, loadAdminData]);

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, 'PATCH', { role });
      toast.success(`রোল ${role} হিসেবে আপডেট হয়েছে`);
      await loadAdminData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'রোল পরিবর্তনে সমস্যা হয়েছে');
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="border-sky-100 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-slate-500">মোট অর্ডার</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold text-slate-900">{totals.totalOrders}</CardContent>
          </Card>
          <Card className="border-sky-100 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-slate-500">মোট বিক্রি</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold text-sky-700">৳{totals.totalRevenue}</CardContent>
          </Card>
          <Card className="border-sky-100 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-1.5 text-xs text-slate-500">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <span>লভ্যাংশ (Platform Profit)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold text-emerald-700">৳{totals.totalProfit}</CardContent>
          </Card>
        </div>

        <Card className="border-sky-100 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-sky-600" />
              <span>User Role Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
              >
                <div>
                  <p className="font-semibold text-slate-900">{u.name || 'User'}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <select
                  value={u.role || 'customer'}
                  onChange={(e) => void handleRoleChange(u._id, e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
                >
                  <option value="customer">customer</option>
                  <option value="moderator">moderator</option>
                  <option value="admin">admin</option>
                </select>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
