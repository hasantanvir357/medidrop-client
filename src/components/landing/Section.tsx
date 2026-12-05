import type { ReactNode } from 'react';

type SectionProps = {
  /** Anchor id, e.g. `contact` so `/​#contact` links scroll here. */
  id?: string;
  children: ReactNode;
  /** Background tone: white (default), muted slate or soft sky. */
  tone?: 'white' | 'muted' | 'sky';
  className?: string;
};

const TONES: Record<NonNullable<SectionProps['tone']>, string> = {
  white: 'bg-white',
  muted: 'bg-slate-50',
  sky: 'bg-sky-50/60',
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
