import { useSyncExternalStore } from 'react';
import { PAUSE_KEY } from './theme-script';

/*
  Shared motion state. "Paused" stops ongoing motion: keyword rotation, metal sheen and
  canvases (WCAG 2.2.2). It defaults to paused under prefers-reduced-motion and follows
  that setting if it changes while the page is open.
*/
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function readPaused(): boolean {
  return document.documentElement.classList.contains('motion-paused');
}

export function setMotionPaused(paused: boolean) {
  document.documentElement.classList.toggle('motion-paused', paused);
  try {
    sessionStorage.setItem(PAUSE_KEY, paused ? '1' : '0');
  } catch {
    /* storage blocked: applies to this page view only */
  }
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const onChange = () => {
    const root = document.documentElement;
    root.classList.toggle('motion-ok', !mq.matches);
    root.classList.toggle('motion-paused', mq.matches);
    notify();
  };
  mq.addEventListener('change', onChange);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener('change', onChange);
  };
}

/** True when ongoing motion should be stopped. Renders false on the server. */
export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, readPaused, () => false);
}
