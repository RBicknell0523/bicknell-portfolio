import { useSyncExternalStore } from 'react';

import { THEME_KEY } from './theme-script';

export type ThemePref = 'system' | 'light' | 'dark';
const ORDER: ThemePref[] = ['system', 'light', 'dark'];

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function readPref(): ThemePref {
  const p = document.documentElement.dataset.themePref;
  return p === 'light' || p === 'dark' ? p : 'system';
}

function apply(pref: ThemePref) {
  const root = document.documentElement;
  const dark = pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.themePref = pref;
  syncThemeColor();
}

/** Points the browser UI colour at the active theme, including an explicit choice that differs from the OS. */
export function syncThemeColor() {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  if (!bg) return;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = bg;
  });
}

export function setThemePref(pref: ThemePref) {
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* storage blocked: the choice still applies for this page view */
  }
  apply(pref);
  notify();
}

export function nextThemePref(pref: ThemePref): ThemePref {
  return ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const onSystem = () => {
    if (readPref() === 'system') {
      apply('system');
      notify();
    }
  };
  mq.addEventListener('change', onSystem);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener('change', onSystem);
  };
}

/** Current theme preference. Renders "system" on the server, then the stored choice. */
export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, readPref, () => 'system');
}
