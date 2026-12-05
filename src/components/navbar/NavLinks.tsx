import Link from 'next/link';
import { NAV_LINKS } from './nav-config';

type NavLinksProps = {
  /** Extra classes for the <nav> element (e.g. layout on mobile). */
  className?: string;
  /** Extra classes applied to every link. */
  linkClassName?: string;
  /** Called after a link is clicked (used by the mobile drawer to close itself). */
  onNavigate?: () => void;
};

/** Horizontal link list shown on desktop, vertical on mobile. */
export default function NavLinks({
  className = '',
  linkClassName = '',
  onNavigate,
}: NavLinksProps) {
  return (
    <nav className={`items-center gap-6 text-sm font-medium text-slate-600 ${className}`}>
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className={`transition hover:text-sky-600 ${linkClassName}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
