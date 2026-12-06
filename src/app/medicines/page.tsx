import type { Metadata } from 'next';
import { Suspense } from 'react';
import MedicineCatalog from '@/components/medicines/MedicineCatalog';

export const metadata: Metadata = {
  title: 'Medicines — MediDrop',
  description: 'Browse and order medicines for fast delivery.',
};

/** Shown while the client catalog (which reads the URL) hydrates. */
function CatalogFallback() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 h-9 w-64 animate-pulse rounded bg-slate-200" />
      <div className="mb-6 h-10 w-full max-w-xl animate-pulse rounded-lg bg-slate-100" />
      <div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        aria-hidden="true"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </main>
  );
}

export default function MedicinesPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <MedicineCatalog />
    </Suspense>
  );
}
