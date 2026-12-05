import Link from 'next/link';
import { Heart } from 'lucide-react';
import CurrentYear from '@/components/CurrentYear';
import { NAV_LINKS } from '@/components/navbar/nav-config';

type FooterColumn = {
  title: string;
  links: { label: string; href: string }[];
};

const COLUMNS: FooterColumn[] = [
  {
    title: 'Company',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Consultants', href: '/consultants' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Medicines', href: '/medicines' },
      { label: 'Urgent / STAT delivery', href: '/#contact' },
      { label: 'Temperature-safe delivery', href: '/#contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', href: '/login' },
      { label: 'Sign Up', href: '/register' },
      { label: 'Dashboard', href: '/dashboard' },
    ],
  },
];

/** Site footer: brand, link columns and a slim bottom bar. */
export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
        {/* Brand */}
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-sky-500 to-emerald-500 font-bold text-white shadow-sm">
              +
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Medi<span className="text-sky-600">Drop</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
            Your trusted medical courier — delivering medicines, prescriptions and medical parcels
            safely across the city, on time, every time.
          </p>
        </div>

        {/* Link columns */}
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h3 className="text-sm font-semibold text-slate-900">{column.title}</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition hover:text-sky-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © <CurrentYear /> MediDrop. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Made with <Heart className="h-4 w-4 fill-rose-500 text-rose-500" /> for healthier cities
          </p>
          <div className="flex gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-sky-600"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
