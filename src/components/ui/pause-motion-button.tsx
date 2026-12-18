'use client';

import { setMotionPaused, useMotionPaused } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** Stops and restarts ongoing motion on the page (WCAG 2.2.2 pause, stop, hide). */
export function PauseMotionButton({ className }: { className?: string }) {
  const paused = useMotionPaused();
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setMotionPaused(!paused)}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border border-input px-4 text-sm font-medium',
        'transition-colors duration-[var(--dur-micro)] hover:border-primary hover:text-primary',
        className,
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
      <span>{paused ? 'Play motion' : 'Pause motion'}</span>
    </button>
  );
}
