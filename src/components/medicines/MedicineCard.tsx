import { ClipboardList, Pill, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Medicine } from '@/lib/medicines';

type MedicineCardProps = {
  medicine: Medicine;
};

/** Badge colours for the severity level returned by the API. */
const SEVERITY_STYLES: Record<Medicine['severityLevel'], string> = {
  Low: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-700',
  High: 'border-red-200 bg-red-50 text-red-700',
};

function getStockStatus(stock: number): { label: string; className: string } {
  if (stock <= 0) return { label: 'Out of stock', className: 'text-red-600' };
  if (stock <= 10) return { label: `Low stock · ${stock} left`, className: 'text-amber-600' };
  return { label: 'In stock', className: 'text-emerald-600' };
}

/**
 * Single medicine result card: key details, badges and the (placeholder)
 * Add to Order action with sonner toast feedback.
 */
export default function MedicineCard({ medicine }: MedicineCardProps) {
  const outOfStock = medicine.stock <= 0;
  const stock = getStockStatus(medicine.stock);
  const severityStyle =
    SEVERITY_STYLES[medicine.severityLevel] ?? SEVERITY_STYLES.Low;

  const handleAddToOrder = () => {
    if (outOfStock) {
      toast.error(`${medicine.name} is out of stock`);
      return;
    }
    toast.success(`${medicine.name} added to your order`);
  };

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-base font-bold leading-snug text-slate-900">{medicine.name}</h2>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${severityStyle}`}
        >
          {medicine.severityLevel}
        </span>
      </div>

      <p className="flex items-center gap-1.5 text-sm text-slate-600">
        <Pill className="h-3.5 w-3.5 shrink-0 text-sky-600" aria-hidden="true" />
        {[medicine.strength, medicine.dosageForm].filter(Boolean).join(' · ') ||
          'Details unavailable'}
      </p>

      <dl className="space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-slate-500">Generic:</dt>
          <dd className="text-slate-700">{medicine.genericName}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-slate-500">Manufacturer:</dt>
          <dd className="text-slate-700">{medicine.manufacturer}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-slate-500">Category:</dt>
          <dd className="text-slate-700">{medicine.category}</dd>
        </div>
      </dl>

      {medicine.requiresPrescription && (
        <p className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700">
          <ClipboardList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Prescription required
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <p className="text-lg font-bold text-slate-900">
            ৳{medicine.price.toFixed(2)}
          </p>
          <p className={`text-xs font-medium ${stock.className}`}>{stock.label}</p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={outOfStock}
          onClick={handleAddToOrder}
          className={
            outOfStock
              ? 'bg-slate-100 text-slate-400'
              : 'bg-sky-600 text-white hover:bg-sky-700'
          }
        >
          <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
          {outOfStock ? 'Unavailable' : 'Add to Order'}
        </Button>
      </div>
    </article>
  );
}
