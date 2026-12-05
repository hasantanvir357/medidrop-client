'use client';

import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import Section from './Section';
import SectionHeading from './SectionHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CONTACT_DETAILS } from './content';

/** Contact details + message form (anchored by `#contact`). */
export default function ContactSection() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setSent(true);
  };

  return (
    <Section id="contact" tone="muted" className="border-t border-slate-100">
      <SectionHeading
        eyebrow="Contact us"
        title="Talk to the MediDrop team"
        subtitle="Questions about an order, delivery or partnership? Send us a message and we will reply within one working day."
      />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Details */}
        <ul className="flex flex-col gap-4">
          {CONTACT_DETAILS.map((detail) => (
            <li
              key={detail.label}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <detail.icon className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                  {detail.label}
                </span>
                <span className="text-sm font-semibold text-slate-900">{detail.value}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">Your name</span>
              <Input type="text" name="name" placeholder="Jane Doe" required />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <Input type="email" name="email" placeholder="jane@example.com" required />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Message</span>
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Tell us how we can help..."
              className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            />
          </label>

          <Button type="submit" className="h-11 bg-sky-600 px-6 text-white hover:bg-sky-700">
            Send message
            <Send className="h-4 w-4" />
          </Button>

          {sent && (
            <p role="status" className="text-sm font-medium text-emerald-600">
              Thanks! Your message has been sent — we will get back to you soon.
            </p>
          )}
        </form>
      </div>
    </Section>
  );
}
