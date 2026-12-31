'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/lib/api';
import AddToCartButton from '@/components/AddToCartButton';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Medicine {
  _id: string;
  name: string;
  genericName: string;
  category: string;
  manufacturer: string;
  price: number;
  stripPrice?: number;
  unitsPerStrip?: number;
  stock: number;
}

interface MedicinesResponse {
  medicines?: Medicine[];
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [modes, setModes] = useState<Record<string, 'quantity' | 'strip'>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<MedicinesResponse>('/api/medicines');
        if (active) {
          setMedicines(Array.isArray(res?.medicines) ? res.medicines : []);
        }
      } catch (err) {
        if (active) {
          toast.error(err instanceof Error ? err.message : 'ওষুধের তালিকা লোড করা যায়নি');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(medicines.map((m) => m.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [medicines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchesCat = category === 'All' || m.category === category;
      const matchesText =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
  }, [medicines, query, category]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Medicines</h1>
            <p className="text-xs text-slate-500">পিস বা স্ট্রিপ বেছে নিয়ে সরাসরি কার্টে যোগ করুন।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-60">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="নাম বা জেনেরিক খুঁজুন..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((med) => {
            const buyMode = modes[med._id] || 'quantity';
            const units = Math.max(1, med.unitsPerStrip || 10);
            const stripPrice = med.stripPrice && med.stripPrice > 0 ? med.stripPrice : med.price * units;

            return (
              <Card key={med._id} className="border-sky-100 bg-white">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base text-slate-900">{med.name}</CardTitle>
                    <Badge variant="outline">{med.category}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {med.genericName} • {med.manufacturer}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-700">
                    <span>
                      ৳{med.price}/pc • ৳{stripPrice}/strip
                    </span>
                    <span className="font-medium text-emerald-700">Stock: {med.stock}</span>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setModes((prev) => ({ ...prev, [med._id]: 'quantity' }))}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        buyMode === 'quantity' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Single
                    </button>
                    <button
                      type="button"
                      onClick={() => setModes((prev) => ({ ...prev, [med._id]: 'strip' }))}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        buyMode === 'strip' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Strip ({units} pcs)
                    </button>
                  </div>

                  <AddToCartButton medicine={med} buyMode={buyMode} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
