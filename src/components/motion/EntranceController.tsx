'use client';

import { useEffect } from 'react';
import { syncThemeColor } from '@/lib/theme';

/**
 * Starts the entrance choreography once React has hydrated, and syncs the browser UI colour.
 * Two animation frames let the hidden state paint first, so transitions actually run.
 * If this never runs, the head script's failsafe removes the hidden states after 3s.
 */
export function EntranceController() {
  useEffect(() => {
    syncThemeColor();
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => document.documentElement.classList.add('entered'));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);
  return null;
}
