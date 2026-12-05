import Link from 'next/link';

/** The MediDrop logo mark + wordmark used at the top left of the navbar. */
export default function BrandLogo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="flex shrink-0 items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-sky-500 to-emerald-500 font-bold text-white shadow-sm">
        +
      </span>
      <span className="text-xl font-bold tracking-tight text-slate-900">
        Medi<span className="text-sky-600">Drop</span>
      </span>
    </Link>
  );
}
