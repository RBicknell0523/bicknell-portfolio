/** RB monogram from Concept D: a copper grid with the initials on its diagonal. Decorative next to the name. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 34" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brand-copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cu-3)" />
          <stop offset=".55" stopColor="var(--cu-1)" />
          <stop offset="1" stopColor="var(--cu-2)" />
        </linearGradient>
      </defs>
      <path d="M3 3h28v28H3z M3 17h28 M17 3v28" fill="none" stroke="url(#brand-copper)" strokeWidth="1.5" />
      <g className="font-display" fill="currentColor" fontSize="12" fontWeight="800" textAnchor="middle">
        <text x="10" y="14.5">R</text>
        <text x="24" y="28.5">B</text>
      </g>
    </svg>
  );
}
