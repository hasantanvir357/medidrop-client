import type { ReactNode } from 'react';

type SectionProps = {
  /** Anchor id, e.g. `contact` so `/​#contact` links scroll here. */
  id?: string;
  children: ReactNode;
  /** Background tone: white (default), soft ice/mint wash or sky gradient. */
  tone?: 'white' | 'muted' | 'sky';
  className?: string;
};

/** Background tones: white cards, soft ice→mint wash, sky/mint gradient. */
const TONES: Record<NonNullable<SectionProps['tone']>, string> = {
  white: 'bg-white',
  muted: 'bg-linear-to-b from-[#eef8fd] via-white to-[#f4fbf7]',
  sky: 'bg-linear-to-b from-sky-50 via-white to-emerald-50/70',
};

/**
 * Page section wrapper: consistent vertical rhythm and horizontal padding
 * across mobile, tablet and desktop.
 */
export default function Section({ id, children, tone = 'white', className = '' }: SectionProps) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 sm:py-20 ${TONES[tone]} ${className}`}>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
