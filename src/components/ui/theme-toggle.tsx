'use client';

import { nextThemePref, readPref, setThemePref, useThemePref, type ThemePref } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { colorTransition } from '@/lib/transitions';

const LABEL: Record<ThemePref, string> = { system: 'System', light: 'Light', dark: 'Dark' };

/** Cycles System, Light, Dark. The visible label always names the current choice. */
export function ThemeToggle({ className }: { className?: string }) {
  const pref = useThemePref();
  const next = nextThemePref(pref);
  return (
    <button
      type="button"
      // Read the live preference at click time, so fast repeated clicks never reuse a stale value.
      onClick={(event) => setThemePref(nextThemePref(readPref()), event.currentTarget)}
      aria-label={`Theme: ${LABEL[pref]}. Switch to ${LABEL[next]}`}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border border-input px-4 text-sm font-medium',
        colorTransition,
        'duration-[var(--dur-micro)] hover:border-primary hover:text-primary',
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" />
        <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
      </svg>
      <span>{LABEL[pref]}</span>
    </button>
  );
}
