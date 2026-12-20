'use client';

import { useEffect } from 'react';
import { syncThemeColor } from '@/lib/theme';

/**
 * Marks the entrance as done (html.entered) once the CSS entrance animations have finished, and
 * syncs the browser UI colour. The entrance itself starts at first paint and never waits for this.
 * html[data-hydrated] tells the head script's 3s failsafe that hydration happened. It is set at once:
 * the entrance can be frozen in the back-forward cache, and must not count as a failed hydration.
 */
export function EntranceController() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = '';
    syncThemeColor();
    let cancelled = false;
    const running = [...document.querySelectorAll('[data-enter]')].flatMap((el) => el.getAnimations());
    Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (!cancelled) document.documentElement.classList.add('entered');
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
