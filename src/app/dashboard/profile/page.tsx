'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, UserCheck, ArrowLeft } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SessionUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace('/login?redirect=/dashboard/profile');
    }
  }, [session, isPending, router]);

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  const user = session.user as SessionUser;

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-2xl px-4 sm:px-6">
        <Card className="border-sky-100 bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCheck className="h-5 w-5 text-sky-600" />
              <span>Account Profile</span>
            </CardTitle>
            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">{user.role || 'customer'}</Badge>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-500">Full Name</p>
              <p className="font-semibold text-slate-900">{user.name || '—'}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-semibold text-slate-900">{user.email || '—'}</p>
            </div>
            <Button asChild variant="outline" className="gap-1.5">
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
