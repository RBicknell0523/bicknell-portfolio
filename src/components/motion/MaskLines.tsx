/**
 * Text split into masked lines for a Reveal variant="mask" parent.
 * The lines are the real text (one copy), so copy and paste, reader modes and screen readers
 * all get the same sentence. A space between lines keeps the accessible name and copied text
 * from running words together ("Copper and controls", not "Copper andcontrols").
 */
export function MaskLines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span className="mask-line" key={line}>
          {i > 0 ? ' ' : null}
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}
