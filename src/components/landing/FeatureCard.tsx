import type { LucideIcon } from 'lucide-react';

type FeatureCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Colour theme of the icon chip. */
  accent?: 'sky' | 'emerald';
};

const ACCENTS = {
  sky: 'bg-sky-100 text-sky-600',
  emerald: 'bg-emerald-100 text-emerald-600',
};

/** Simple icon + title + description card, reused by several sections. */
export default function FeatureCard({
  icon: Icon,
  title,
  description,
  accent = 'sky',
}: FeatureCardProps) {
  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100/70">
      <span
        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl transition group-hover:scale-105 ${ACCENTS[accent]}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="text-sm leading-relaxed text-slate-600">{description}</p>
    </article>
  );
}
