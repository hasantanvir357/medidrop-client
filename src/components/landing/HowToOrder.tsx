import Section from './Section';
import SectionHeading from './SectionHeading';
import { STEPS } from './content';

/** Four steps from selecting medicines to doorstep delivery. */
export default function HowToOrder() {
  return (
    <Section tone="white">
      <SectionHeading
        eyebrow="How to order"
        title="Four simple steps to your medicine"
        subtitle="No complicated forms — order, pay, track and receive."
      />

      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li
            key={step.step}
            className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-200 hover:shadow-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white">
                <step.icon className="h-5 w-5" />
              </span>
              <span className="text-3xl font-bold text-slate-100">{step.step}</span>
            </div>

            <h3 className="mb-2 text-lg font-semibold text-slate-900">{step.title}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
          </li>
        ))}
      </ol>

      <p className="mt-8 text-center text-sm text-slate-500">
        Pay with{' '}
        <span className="font-semibold text-slate-700">Stripe</span>,{' '}
        <span className="font-semibold text-slate-700">Cash on Delivery</span> or the{' '}
        <span className="font-semibold text-slate-700">Demo Virtual Card</span>.
      </p>
    </Section>
  );
}
