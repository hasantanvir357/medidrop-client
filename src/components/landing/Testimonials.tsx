import { Star } from 'lucide-react';
import Section from './Section';
import SectionHeading from './SectionHeading';
import { TESTIMONIALS } from './content';

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
        />
      ))}
    </div>
  );
}

/** Patient and customer reviews. */
export default function Testimonials() {
  return (
    <Section tone="muted">
      <SectionHeading
        eyebrow="Testimonials"
        title="What our customers say"
        subtitle="Real feedback from patients, clinics and regular customers."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <figure
            key={testimonial.name}
            className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <Stars rating={testimonial.rating} />
            <blockquote className="flex-1 text-sm leading-relaxed text-slate-600">
              “{testimonial.quote}”
            </blockquote>
            <figcaption className="border-t border-slate-100 pt-4">
              <p className="text-sm font-semibold text-slate-900">{testimonial.name}</p>
              <p className="text-xs text-slate-500">{testimonial.role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
