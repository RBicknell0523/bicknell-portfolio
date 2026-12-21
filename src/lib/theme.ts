import { useSyncExternalStore } from 'react';

import { endTide, playTide } from './copper-tide';
import { readStorage, writeStorage } from './safe-storage';
import { THEME_KEY } from './theme-script';

export type ThemePref = 'system' | 'light' | 'dark';
const ORDER: ThemePref[] = ['system', 'light', 'dark'];

const QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
let media: MediaQueryList | null = null;

const valid = (p: string | null | undefined): p is 'light' | 'dark' => p === 'light' || p === 'dark';

/** The active preference: what the head script applied, else storage, else System. */
export function readPref(): ThemePref {
  const applied = document.documentElement.dataset.themePref;
  if (applied === 'system' || valid(applied)) return applied;
  const stored = readStorage('localStorage', THEME_KEY);
  return valid(stored) ? stored : 'system';
}

const isDark = (pref: ThemePref) => pref === 'dark' || (pref === 'system' && matchMedia(QUERY).matches);

function apply(pref: ThemePref) {
  const root = document.documentElement;
  const dark = isDark(pref);
  // Links and buttons fade their own colors, which left them in the old theme long after the page had changed.
  root.dataset.themeChanging = '';
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.themePref = pref;
  syncThemeColor();
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeChanging));
}

/** Points the browser UI colour at the active theme, including an explicit choice that differs from the OS. */
export function syncThemeColor() {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  if (!bg) return;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = bg;
  });
}

/** Sets the preference. `from` is the control that asked, where the Copper Tide starts (lib/copper-tide.ts). */
export function setThemePref(pref: ThemePref, from?: Element | null) {
  writeStorage('localStorage', THEME_KEY, pref);
  const root = document.documentElement;
  // Set now, so fast repeated clicks read the new choice while the page is still changing.
  root.dataset.themePref = pref;
  const still = root.classList.contains('motion-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A wave still running ends here, showing the theme it was bringing in. The newest choice then takes over.
  endTide();
  // Firefox can move the page while a view transition starts (it did with the old fade too). Put it back.
  const [x, y] = [scrollX, scrollY];
  const restore = () => (scrollX !== x || scrollY !== y) && scrollTo(x, y);
  const change = () => {
    apply(readPref());
    restore();
    requestAnimationFrame(restore);
  };
  if (still || (root.dataset.theme === 'dark') === isDark(pref)) {
    // Nothing to see change (System that matches, or motion off): no transition.
    apply(pref);
  } else if (!playTide(from, change) && document.startViewTransition) {
    // No control to start from: the whole page fades as one picture (motion.css).
    const { ready } = document.startViewTransition(change);
    // A second click or a hidden tab skips the fade. The theme still changes.
    ready.catch(() => {});
  } else if (!document.startViewTransition) apply(pref);
  notify();
}

export function nextThemePref(pref: ThemePref): ThemePref {
  return ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
}

function onSystemChange() {
  if (readPref() === 'system') {
    apply('system');
    notify();
  }
}

// One media-query listener for every consumer, attached with the first and removed with the last.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!media) {
    media = matchMedia(QUERY);
    media.addEventListener('change', onSystemChange);
    // The OS theme may have changed between the head script and hydration: reconcile once.
    const want = media.matches ? 'dark' : 'light';
    if (readPref() === 'system' && document.documentElement.dataset.theme !== want) onSystemChange();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && media) {
      media.removeEventListener('change', onSystemChange);
      media = null;
    }
  };
}

// A page restored by Back or Forward: the head script has already applied the latest choice. Tell the controls.
if (typeof window !== 'undefined') {
  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    syncThemeColor();
    notify();
  });
}

/** Current theme preference. Renders "system" on the server, then the stored choice. */
export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, readPref, () => 'system');
}
