"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  getDashboardPathByRole,
  requireLoginWithToast,
} from "@/lib/authGuard";

export default function DashboardEntryPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    async function redirectByRole() {
      const user = await requireLoginWithToast(router, "/dashboard");
      if (!active) return;

      if (!user) {
        setChecking(false);
        return;
      }

      router.replace(getDashboardPathByRole(user.role));
    }

    void redirectByRole();
    return () => {
      active = false;
    };
  }, [router]);

  if (!checking) return null;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-600">
      <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      <p className="text-sm">আপনার ড্যাশবোর্ড যাচাই করা হচ্ছে...</p>
    </div>
  );
}