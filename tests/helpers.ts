import type { Page } from '@playwright/test';

export const DS = '/design-system';
export const WIDTHS = [320, 390, 639, 640, 641, 768, 1024, 1440, 1920] as const;
export const THEMES = ['dark', 'light'] as const;

type StorageKind = 'localStorage' | 'sessionStorage';

/** Makes the given storage throw SecurityError on access, like a browser with storage blocked. */
export async function blockStorage(page: Page, kinds: StorageKind[]) {
  await page.addInitScript((list: StorageKind[]) => {
    for (const kind of list) {
      Object.defineProperty(window, kind, {
        configurable: true,
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    }
  }, kinds);
}

/** Stores a value before any page script runs. */
export async function seedStorage(page: Page, kind: StorageKind, key: string, value: string) {
  await page.addInitScript(([k, key, value]) => window[k as StorageKind].setItem(key, value), [kind, key, value]);
}

const JS_CHUNK = /\/_next\/static\/chunks\/.*\.js(\?|$)/;

/** React never hydrates: every JS chunk fails to load (CSS still loads). */
export async function failHydration(page: Page) {
  await page.route(JS_CHUNK, (route) => route.abort());
}

/** React hydrates late: JS chunks are held for `ms`. */
export async function delayHydration(page: Page, ms: number) {
  await page.route(JS_CHUNK, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue().catch(() => {});
  });
}

export async function htmlState(page: Page) {
  return page.evaluate(() => {
    const d = document.documentElement;
    return {
      theme: d.dataset.theme ?? null,
      pref: d.dataset.themePref ?? null,
      motionOk: d.classList.contains('motion-ok'),
      paused: d.classList.contains('motion-paused'),
      entered: d.classList.contains('entered'),
      background: getComputedStyle(document.body).backgroundColor,
      themeColor: [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((m) => m.content.toLowerCase()),
    };
  });
}

/** Lowest opacity among the hero's entrance elements (1 means fully visible). */
export async function heroOpacity(page: Page) {
  return page.evaluate(() => Math.min(...[...document.querySelectorAll('[data-enter]')].map((el) => Number(getComputedStyle(el).opacity))));
}

export async function activeKeyword(page: Page) {
  return page.evaluate(() => [...document.querySelectorAll('.kw > span')].findIndex((s) => s.hasAttribute('data-active')));
}

export const PAPER = 'rgb(245, 242, 237)';
export const OBSIDIAN = 'rgb(6, 6, 8)';

/** WCAG 2.x relative luminance contrast of two "rgb(r, g, b)" strings or [r,g,b] arrays. */
export function contrast(a: number[], b: number[]) {
  const lum = ([r, g, bl]: number[]) => {
    const f = (v: number) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
