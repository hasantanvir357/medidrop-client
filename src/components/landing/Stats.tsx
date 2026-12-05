import Section from './Section';
import { STATS } from './content';

/** Delivery and trust metrics in a bold full-width band. */
export default function Stats() {
  return (
    <Section
      tone="sky"
      className="border-y border-sky-100 bg-linear-to-br from-sky-600 to-emerald-600"
    >
      <dl className="grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1">
            <dt className="order-2 text-sm font-medium text-sky-50">{stat.label}</dt>
            <dd className="order-1 text-4xl font-bold text-white sm:text-5xl">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
