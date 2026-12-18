'use client';

import { useEffect, useRef, useState } from 'react';
import { useThemePref } from '@/lib/theme';

type TokenSwatchProps = {
  token: string;
  name: string;
  use: string;
  /** Minimum contrast against the background. 0 means no text sits directly on it. */
  min: number;
  /** fill: a background colour. decorative: lines that never carry meaning alone. */
  kind?: 'text' | 'fill' | 'decorative';
};

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function parse(color: string): number[] | null {
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  return m[1].split(/[ ,/]+/).slice(0, 3).map(Number);
}

const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

/**
 * Reads the token's live value from CSS and measures it against the background of the
 * same theme scope, so the figures can never drift from the stylesheet.
 */
export function TokenSwatch({ token, name, use, min, kind = 'text' }: TokenSwatchProps) {
  const chip = useRef<HTMLSpanElement>(null);
  const themePref = useThemePref();
  const [reading, setReading] = useState<{ hex: string; ratio: number } | null>(null);

  useEffect(() => {
    const el = chip.current;
    if (!el) return;
    const scope = el.closest<HTMLElement>('[data-theme]') ?? document.documentElement;
    const fg = parse(getComputedStyle(el).backgroundColor);
    const bg = parse(getComputedStyle(scope).backgroundColor);
    if (!fg || !bg) return;
    const [a, b] = [luminance(fg), luminance(bg)];
    setReading({ hex: toHex(fg), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) });
  }, [token, themePref]);

  const passes = reading ? reading.ratio >= min : true;

  return (
    <li className="grid grid-cols-[2.5rem_1fr] items-start gap-x-4 border-t border-border py-3">
      <span
        ref={chip}
        className="mt-0.5 size-10 rounded-sm border border-input"
        style={{ backgroundColor: `var(${token})` }}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-muted-foreground">{use}</p>
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 font-mono text-meta text-muted-foreground">
          <dt>Value</dt>
          <dd>{reading?.hex ?? '…'}</dd>
          <dt>Contrast</dt>
          <dd>
            {reading ? `${reading.ratio.toFixed(2)}:1` : '…'}
            {min > 0 ? (
              <span className={passes ? 'text-status' : 'text-destructive'}>
                {passes ? `, passes ${min}:1` : `, below ${min}:1`}
              </span>
            ) : (
              <span>{kind === 'fill' ? ', background fill' : ', decorative only'}</span>
            )}
          </dd>
        </dl>
      </div>
    </li>
  );
}
