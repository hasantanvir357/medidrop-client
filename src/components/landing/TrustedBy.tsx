import { Building } from 'lucide-react';
import { PARTNERS } from './content';

/** Healthcare & logistics partner strip shown right below the hero. */
export default function TrustedBy() {
  return (
    <section className="border-y border-slate-100 bg-white py-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase">
          Trusted by top companies
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {PARTNERS.map((partner) => (
            <li
              key={partner}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
            >
              <Building className="h-4 w-4 text-sky-600" />
              {partner}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
