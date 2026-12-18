/**
 * Text split into masked lines for a Reveal variant="mask" parent.
 * Screen readers get one clean sentence; the per-line visual copies are hidden from them.
 */
export function MaskLines({ lines }: { lines: string[] }) {
  return (
    <>
      <span className="sr-only">{lines.join(' ')}</span>
      <span aria-hidden="true">
        {lines.map((line) => (
          <span className="mask-line" key={line}>
            <span>{line}</span>
          </span>
        ))}
      </span>
    </>
  );
}
