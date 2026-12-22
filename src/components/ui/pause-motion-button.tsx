'use client';

import { useId } from 'react';
import { setMotionPaused, useMotionState } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { colorTransition } from '@/lib/transitions';

/**
 * Stops and restarts ongoing motion on the page (WCAG 2.2.2 pause, stop, hide).
 * Toggle-button pattern: the accessible name stays "Pause motion" and aria-pressed carries the
 * state. Sighted users get the same information as text ("Playing" or "Paused"), not only an icon.
 * While the OS asks for reduced motion, motion stays off and the control says why.
 */
export function PauseMotionButton({ className }: { className?: string }) {
  const { paused, osReduced } = useMotionState();
  const noteId = useId();

  return (
    <span data-pause-control className={cn('inline-flex flex-col items-end gap-1', className)}>
      <button
        type="button"
        aria-pressed={paused}
        aria-disabled={osReduced || undefined}
        aria-describedby={osReduced ? noteId : undefined}
        onClick={() => {
          if (!osReduced) setMotionPaused(!paused);
        }}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium',
          colorTransition,
          'duration-[var(--dur-micro)]',
          paused ? 'border-primary bg-muted text-foreground' : 'border-input bg-background',
          osReduced ? 'cursor-not-allowed' : 'hover:border-primary hover:text-primary',
        )}
      >
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
          {paused ? (
            <path d="M5 3l8 5-8 5z" fill="currentColor" />
          ) : (
            <>
              <rect x="4" y="3" width="2.5" height="10" fill="currentColor" />
              <rect x="9.5" y="3" width="2.5" height="10" fill="currentColor" />
            </>
          )}
        </svg>
        <span>Pause motion</span>
        <span aria-hidden="true" data-motion-state className="font-mono text-meta text-muted-foreground">
          {paused ? 'Paused' : 'Playing'}
        </span>
      </button>
      {osReduced ? (
        <span id={noteId} className="font-mono text-meta text-muted-foreground">
          Reduced by your system setting
        </span>
      ) : null}
    </span>
  );
}
