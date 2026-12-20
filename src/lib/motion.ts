import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from './safe-storage';
import { PAUSE_KEY } from './theme-script';

/*
  The one source of truth for motion (WCAG 2.2.2 pause, 2.3.3 reduced motion).
  Two inputs are kept apart and combined by a single rule:

    paused = osReducedMotion || userPaused

  - The OS setting always wins while it is on. It never rewrites the user's choice.
  - The user's choice lasts for the browser session (sessionStorage, memory if blocked).
  Consumers (keyword, sheen, future WebGL canvases) read `paused` from useMotionPaused()
  or the html.motion-paused class, so they all stop on the same signal.
*/
export type MotionState = {
  /** prefers-reduced-motion: reduce */
  osReduced: boolean;
  /** The user pressed "Pause motion" this session. */
  userPaused: boolean;
  /** Effective state: stop ongoing motion. */
  paused: boolean;
};

const QUERY = '(prefers-reduced-motion: reduce)';
const SERVER_STATE: MotionState = { osReduced: false, userPaused: false, paused: false };

const make = (osReduced: boolean, userPaused: boolean): MotionState => ({ osReduced, userPaused, paused: osReduced || userPaused });

let state: MotionState | null = null;
const listeners = new Set<() => void>();
let media: MediaQueryList | null = null;

function current(): MotionState {
  if (!state) state = make(matchMedia(QUERY).matches, readStorage('sessionStorage', PAUSE_KEY) === '1');
  return state;
}

function apply(next: MotionState) {
  state = next;
  const root = document.documentElement;
  root.classList.toggle('motion-paused', next.paused);
  // motion-ok arms hidden "before" states. Never re-arm after the head script gave up (recovery).
  root.classList.toggle('motion-ok', !next.osReduced && !root.classList.contains('motion-recovered'));
  listeners.forEach((listener) => listener());
}

function onSystemChange(event: MediaQueryListEvent) {
  apply(make(event.matches, current().userPaused));
}

// One media-query listener for all consumers, attached on the first subscriber and removed
// with the last (also correct under React Strict Mode's subscribe, unsubscribe, subscribe).
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!media) {
    media = matchMedia(QUERY);
    media.addEventListener('change', onSystemChange);
    // The OS setting may have changed between the head script and hydration: reconcile once.
    const next = make(media.matches, current().userPaused);
    const root = document.documentElement;
    const stale = root.classList.contains('motion-paused') !== next.paused || (next.osReduced && root.classList.contains('motion-ok'));
    if (stale || next.osReduced !== current().osReduced) apply(next);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && media) {
      media.removeEventListener('change', onSystemChange);
      media = null;
    }
  };
}

// A page restored by Back or Forward: pause may have changed on another page, and the OS setting while it was away.
if (typeof window !== 'undefined') {
  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    const stored = readStorage('sessionStorage', PAUSE_KEY);
    apply(make(matchMedia(QUERY).matches, stored === null ? current().userPaused : stored === '1'));
  });
}

export function setMotionPaused(paused: boolean) {
  writeStorage('sessionStorage', PAUSE_KEY, paused ? '1' : '0');
  apply(make(current().osReduced, paused));
}

/** Full motion state. Renders "not paused" on the server. */
export function useMotionState(): MotionState {
  return useSyncExternalStore(subscribe, current, () => SERVER_STATE);
}

/** True when ongoing motion should be stopped. Renders false on the server. */
export function useMotionPaused(): boolean {
  return useMotionState().paused;
}
