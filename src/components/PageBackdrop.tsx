type PageBackdropProps = {
  /** Set to false where a page already paints its own surface. */
  dots?: boolean;
  className?: string;
};

const TRIANGLES = [
  'left-[7%] top-40 h-14 w-14 -rotate-12 bg-emerald-300/25',
  'left-[14%] top-[26rem] h-8 w-8 rotate-12 bg-sky-300/30',
  'right-[9%] top-32 h-16 w-16 rotate-[18deg] bg-emerald-300/20',
  'right-[16%] top-[22rem] h-7 w-7 -rotate-6 bg-sky-300/30',
  'left-[46%] top-[34rem] h-9 w-9 rotate-45 bg-teal-300/20',
];

/**
 * Full-bleed soft medical backdrop: cool ice-blue → white → mint wash, a
 * fading dot grid and a few tinted triangles, matching the reference design.
 * Rendered once in the root layout so every route inherits the surface.
 */
export default function PageBackdrop({ dots = true, className = '' }: PageBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 page-backdrop" />
      {dots && <div className="absolute inset-x-0 top-0 h-80 page-backdrop-dots" />}
      {TRIANGLES.map((position) => (
        <span key={position} className={`absolute page-backdrop-triangle ${position}`} />
      ))}
      <span className="absolute right-[24%] top-[14rem] h-2.5 w-2.5 rounded-full bg-emerald-400/40" />
      <span className="absolute left-[30%] top-24 h-2 w-2 rounded-full bg-sky-400/45" />
    </div>
  );
}
