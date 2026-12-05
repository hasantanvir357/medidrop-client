import Link from 'next/link';
import { ArrowLeft, Clock } from 'lucide-react';

type ComingSoonProps = {
  title: string;
  description: string;
};

/**
 * Shared placeholder used by routes that are planned but not built yet, so no
 * navbar or landing page link ever leads to a 404.
 */
export default function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center gap-5 px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
        <Clock className="h-7 w-7" />
      </span>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="text-base leading-relaxed text-slate-600">{description}</p>

      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700">
        Coming soon
      </span>

      <Link
        href="/"
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-600 transition hover:text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
    </main>
  );
}
