'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Section from './Section';
import SectionHeading from './SectionHeading';
import { FAQS } from './content';

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white transition focus-within:border-sky-300">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-sm font-semibold text-slate-900 sm:text-base">{question}</span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
          {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </span>
      </button>

      {open && (
        <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
          {answer}
        </p>
      )}
    </div>
  );
}

/** Frequently asked questions — one panel open at a time. */
export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section tone="white">
      <SectionHeading
        eyebrow="FAQ"
        title="Questions, answered"
        subtitle="Everything about ordering, delivery, payments and cancellations."
      />

      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        {FAQS.map((faq, index) => (
          <FaqItem
            key={faq.question}
            question={faq.question}
            answer={faq.answer}
            open={openIndex === index}
            onToggle={() => setOpenIndex(openIndex === index ? null : index)}
          />
        ))}
      </div>
    </Section>
  );
}
