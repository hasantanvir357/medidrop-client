import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { HERO } from './content';

/** Hero visual: a small mock tracking card, built with markup only. */
function TrackingCard() {
  const stages = [
    { label: 'Order confirmed', time: '10:02 AM', done: true },
    { label: 'Packed at pharmacy', time: '10:09 AM', done: true },
    { label: 'Rider on the way', time: '10:24 AM', done: false },
  ];

  return (
    <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xl shadow-sky-100/60">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Order</p>
          <p className="text-sm font-semibold text-slate-900">#MD-2041</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          On the way
        </span>
      </div>

      <ol className="space-y-5 py-5">
        {stages.map((stage) => (
          <li key={stage.label} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                stage.done ? 'bg-emerald-500 text-white' : 'bg-sky-100 text-sky-600'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
            <span className="flex-1 text-sm font-medium text-slate-700">{stage.label}</span>
            <span className="text-xs text-slate-400">{stage.time}</span>
          </li>
        ))}
      </ol>

      <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm text-slate-700">
        <MapPin className="h-4 w-4 text-sky-600" />
        Delivering to <span className="font-semibold">Dhanmondi 27</span>
      </div>
    </div>
  );
}

/** First section of the landing page: headline, CTAs and trust highlights. */
export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-sky-50 via-white to-emerald-50/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 page-backdrop-dots"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Copy */}
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-4 py-1.5 text-xs font-semibold text-sky-700 shadow-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            {HERO.badge}
          </span>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
            {HERO.title}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {HERO.subtitle}
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href={HERO.primaryCta.href}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white shadow-lg shadow-sky-600/25 transition hover:bg-sky-700"
            >
              {HERO.primaryCta.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={HERO.secondaryCta.href}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white px-6 text-sm font-semibold text-sky-700 transition hover:border-sky-300 hover:bg-sky-50"
            >
              {HERO.secondaryCta.label}
            </Link>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
            {HERO.highlights.map((highlight) => (
              <li
                key={highlight.text}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"
              >
                <highlight.icon className="h-4 w-4 text-emerald-500" />
                {highlight.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual */}
        <div className="relative w-full max-w-md justify-self-center lg:justify-self-end">
          <TrackingCard />
        </div>
      </div>
    </section>
  );
}
