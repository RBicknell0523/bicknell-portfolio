import { useId } from 'react';

export const LETTER_R =
  'M2 3H14L18 7V18L14.6 21.4L22 37H16.3L9.4 22.4H7.2V37H2ZM7.2 8V17.4H11.6L12.8 16.2V9.2L11.6 8Z';
export const COPPER_B =
  'M20.2 3H33L37 7V16L33.6 19.6L38 24V33L34 37H24.2L20.2 28.6ZM25.4 8V17.2H30.6L31.8 16V9.2L30.6 8ZM25.4 22V27.6L27.5 32H31.6L32.8 30.8V23.2L31.6 22Z';

/**
 * RB monogram, drawn for this site. Two condensed, chamfered letters in the spirit of the display face:
 * the R's leg runs down a diagonal and the copper B is cut along the same line, so they lock together.
 * Decorative next to the name. The header and footer each draw one, so every copy gets its own ids for its gradients and clip.
 */
export function BrandMark({ className }: { className?: string }) {
  const id = useId();
  const copper = `${id}copper`;
  const shine = `${id}shine`;
  const clip = `${id}b`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={copper} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cu-2)" />
          <stop offset=".42" stopColor="var(--cu-3)" />
          <stop offset=".5" stopColor="var(--cu-1)" />
          <stop offset="1" stopColor="var(--cu-2)" />
        </linearGradient>
        <linearGradient id={shine}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clip}>
          <path clipRule="evenodd" d={COPPER_B} />
        </clipPath>
      </defs>
      <g fillRule="evenodd">
        <path fill="currentColor" d={LETTER_R} />
        <path
          fill={`url(#${copper})`}
          d={COPPER_B}
        />
      </g>
      {/* Light that crosses the copper when the header logo is pointed at or focused (site.css). */}
      <g clipPath={`url(#${clip})`}>
        <rect data-brand-shine x="4" y="0" width="14" height="40" fill={`url(#${shine})`} />
      </g>
    </svg>
  );
}
