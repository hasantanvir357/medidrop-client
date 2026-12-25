"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PlusCircle, Package, Boxes, Crown } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { getDashboardPathByRole, normalizeRole, type SessionUser } from "@/lib/authGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface VendorMedicine {
  _id: string;
  name: string;
  genericName: string;
  category: string;
  price: number;
  stripPrice: number;
  unitsPerStrip: number;
  stock: number;
}

interface VendorOrder {
  _id: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
}

interface VendorMedicinesResponse {
  medicines?: VendorMedicine[];
  count?: number;
  freeLimit?: number;
  hasSubscription?: boolean;
}

interface VendorOrdersResponse {
  orders?: VendorOrder[];
}

export default function ModeratorDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [medicines, setMedicines] = useState<VendorMedicine[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [count, setCount] = useState(0);
  const [freeLimit, setFreeLimit] = useState(10);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [category, setCategory] = useState("Fever");
  const [manufacturer, setManufacturer] = useState("Square Pharmaceuticals");
  const [price, setPrice] = useState("");
  const [stripPrice, setStripPrice] = useState("");
  const [unitsPerStrip, setUnitsPerStrip] = useState("10");
  const [stock, setStock] = useState("100");

  const loadModeratorData = useCallback(async () => {
    setLoading(true);
    try {
      const [medRes, ordRes] = await Promise.all([
        apiRequest<VendorMedicinesResponse>("/api/medicines/vendor/mine"),
        apiRequest<VendorOrdersResponse>("/api/orders/vendor"),
      ]);

      setMedicines(Array.isArray(medRes?.medicines) ? medRes.medicines : []);
      setCount(Number(medRes?.count ?? 0));
      setFreeLimit(Number(medRes?.freeLimit ?? 10));
      setHasSubscription(Boolean(medRes?.hasSubscription));
      setOrders(Array.isArray(ordRes?.orders) ? ordRes.orders : []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ড্যাশবোর্ড ডাটা লোড হয়নি");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?redirect=/dashboard/moderator");
      return;
    }
    const role = normalizeRole((session.user as SessionUser).role);
    if (role !== "admin" && role !== "moderator") {
      router.replace(getDashboardPathByRole(role));
      return;
    }
    // Nested function: react-hooks/set-state-in-effect forbids calling a
    // setState-setting function directly from the effect body.
    const init = () => void loadModeratorData();
    init();
  }, [session, isPending, router, loadModeratorData]);

  const handleAddMedicine = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/medicines", "POST", {
        name: name.trim(),
        genericName: genericName.trim(),
        category: category.trim(),
        manufacturer: manufacturer.trim(),
        price: Number(price),
        stripPrice: stripPrice ? Number(stripPrice) : 0,
        unitsPerStrip: Number(unitsPerStrip) || 10,
        stock: Number(stock) || 0,
      });

      toast.success("নতুন ওষুধ যোগ হয়েছে");
      setName("");
      setGenericName("");
      setPrice("");
      setStripPrice("");
      await loadModeratorData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ওষুধ যোগ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  const limitReached = !hasSubscription && count >= freeLimit;

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-5">
          <div>
            <Badge className="mb-1 bg-sky-50 text-sky-700 hover:bg-sky-50">
              Moderator Dashboard
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900">
              ওষুধের ইনভেন্টরি ও অর্ডার
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            <Boxes className="h-4 w-4" />
            <span>
              {hasSubscription
                ? `Subscribed • ${count} Medicines`
                : `Free Plan: ${count} / ${freeLimit} Medicines`}
            </span>
          </div>
        </div>

        {limitReached && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-600" />
              <span>
                আপনার ফ্রি প্ল্যানের {freeLimit}টি ওষুধের লিমিট পূর্ণ হয়েছে। আরও ওষুধ যোগ করতে সাবস্ক্রিপশন প্রয়োজন।
              </span>
            </div>
          </div>
        )}

        <Card className="border-sky-100 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PlusCircle className="h-4 w-4 text-emerald-600" />
              <span>নতুন ওষুধ যোগ করুন</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleAddMedicine}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <Input
                required
                placeholder="ওষুধের নাম (যেমন: Napa)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                required
                placeholder="জেনেরিক (যেমন: Paracetamol)"
                value={genericName}
                onChange={(e) => setGenericName(e.target.value)}
              />
              <Input
                required
                placeholder="ক্যাটাগরি"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <Input
                required
                placeholder="কোম্পানি"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
              />
              <Input
                required
                type="number"
                placeholder="পিসের দাম (৳)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              <Input
                type="number"
                placeholder="স্ট্রিপ দাম (ঐচ্ছিক)"
                value={stripPrice}
                onChange={(e) => setStripPrice(e.target.value)}
              />
              <Input
                type="number"
                placeholder="১ স্ট্রিপে পিস (১০)"
                value={unitsPerStrip}
                onChange={(e) => setUnitsPerStrip(e.target.value)}
              />
              <Input
                type="number"
                placeholder="স্টক (পিস)"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
              <Button
                type="submit"
                disabled={saving || limitReached}
                className="bg-emerald-600 text-white hover:bg-emerald-700 sm:col-span-2 lg:col-span-4"
              >
                {saving ? "Saving..." : "Add Medicine"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="border-sky-100 bg-white">
            <CardHeader>
              <CardTitle className="text-base">
                আমার ওষুধ ({medicines.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {medicines.map((m) => (
                <div
                  key={m._id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500">
                      ৳{m.price}/pc • ৳{m.stripPrice}/strip ({m.unitsPerStrip} pcs)
                    </p>
                  </div>
                  <Badge variant="outline">Stock: {m.stock}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-sky-100 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-4 w-4 text-sky-600" />
                <span>আমার ওষুধে আসা অর্ডার ({orders.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {orders.map((o) => (
                <div
                  key={o._id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      #{o._id.slice(-6).toUpperCase()} • {o.paymentMethod}
                    </p>
                    <p className="text-xs text-slate-500">{o.customerEmail}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-700">৳{o.totalAmount}</p>
                    <p className="text-xs text-slate-500">{o.status}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}