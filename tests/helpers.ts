import path from 'node:path';
import type { Page } from '@playwright/test';

export const DS = '/design-system';
/** The Portfolio 2.0 homepage: /preview while it was built (Phases 03 to 8E), the site root since. */
export const PREVIEW = '/';
export const WIDTHS = [320, 390, 639, 640, 641, 768, 1024, 1440, 1920, 2560] as const;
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

const AXE_PATH = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

export async function runAxe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async (tags) => {
    // @ts-expect-error axe is injected above
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return res.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);
  }, AXE_TAGS);
}

export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
}

/**
 * Moves to the next keyboard stop. WebKit's Tab skips links (a Safari default that users can change, and
 * Playwright can't), so there each visible control is focused directly, in page order, after a real key press
 * so that :focus-visible applies.
 */
export async function nextStop(page: Page, index: number, browserName = '') {
  if (browserName !== 'webkit') return page.keyboard.press('Tab');
  if (index === 0) await page.keyboard.press('Shift');
  await page.evaluate((i) => {
    const all = [...document.querySelectorAll<HTMLElement>('a[href], button, summary, input, textarea, select')].filter((el) => el.checkVisibility() && el.tabIndex >= 0);
    if (all[i]) all[i].focus();
    else (document.activeElement as HTMLElement | null)?.blur();
  }, index);
}

/** Walks the keyboard stops and returns what each one looks like while focused. Pass browserName to include links in WebKit. */
export async function tabStops(page: Page, max = 40, browserName = '') {
  const stops: { name: string; outlineStyle: string; outlineWidth: number; outlineColor: string; outlineTransition: boolean; bg: string; box: { top: number; bottom: number; width: number; height: number } }[] = [];
  for (let i = 0; i < max; i++) {
    await nextStop(page, i, browserName);
    // About one frame: focus indicators must be complete immediately, not fade in (Codex re-review).
    await page.waitForTimeout(20);
    const s = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      // Normalise any CSS colour (oklab, color-mix, alpha) to opaque rgb via a canvas,
      // compositing translucent backgrounds over the theme background.
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const toRgba = (c: string) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = c;
        ctx.fillRect(0, 0, 1, 1);
        return [...ctx.getImageData(0, 0, 1, 1).data];
      };
      const scope = el.closest('[data-theme]') ?? document.documentElement;
      const base = toRgba(getComputedStyle(scope).backgroundColor);
      let bg = base.slice(0, 3);
      for (let node: Element | null = el.parentElement; node; node = node.parentElement) {
        const c = toRgba(getComputedStyle(node).backgroundColor);
        if (c[3] === 0) continue;
        const a = c[3] / 255;
        bg = c.slice(0, 3).map((v, i) => v * a + base[i] * (1 - a));
        break;
      }
      const cs = getComputedStyle(el);
      const oc = toRgba(cs.outlineColor);
      const r = el.getBoundingClientRect();
      return {
        name: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}"`,
        outlineStyle: cs.outlineStyle,
        outlineWidth: parseFloat(cs.outlineWidth),
        outlineColor: `rgb(${oc.slice(0, 3).join(', ')})`,
        outlineTransition: el.getAnimations().some((a) => (a as CSSTransition).transitionProperty === 'outline-color'),
        bg: `rgb(${bg.map(Math.round).join(', ')})`,
        box: { top: r.top, bottom: r.bottom, width: r.width, height: r.height },
      };
    });
    if (!s) break;
    if (stops.some((x) => x.name === s.name && x.box.top === s.box.top)) break;
    stops.push(s);
  }
  return stops;
}

/*
  The copper ribbons (Phase 07) draw in a worker where the browser can, and on the page otherwise.
  These helpers reach whichever is drawing, so the tests check the real drawing either way.
*/
type CopperStats = { frame: number; lit: number; detail: number; still: boolean };
type Scope = typeof globalThis & { copper?: { stats: CopperStats; gl: WebGLRenderingContext } };

/** The worker the copper draws in, or null when it draws on the page. */
export async function copperWorker(page: Page) {
  for (const worker of page.workers()) if (await worker.evaluate(() => 'copper' in self).catch(() => false)) return worker;
  return null;
}

/** Runs `fn` where the copper draws: in its worker, or on the page. */
export async function inCopper<T, A = undefined>(page: Page, fn: (arg: A) => T | Promise<T>, arg?: A): Promise<T> {
  const worker = await copperWorker(page);
  const run = fn as unknown as (arg: unknown) => T;
  return worker ? worker.evaluate(run, arg) : page.evaluate(run, arg);
}

/** Frames drawn, how strongly a pointer lights it, and its detail level. */
export async function copperStats(page: Page): Promise<CopperStats> {
  const worker = await copperWorker(page);
  if (worker) return worker.evaluate(() => ({ ...(self as Scope).copper!.stats }));
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-ribbons] canvas');
    return { frame: Number(canvas?.dataset.frame ?? 0), lit: Number(canvas?.dataset.lit ?? 0), detail: Number(canvas?.dataset.detail ?? 0), still: canvas?.dataset.still === 'true' };
  });
}

/** Where it draws: 'worker', 'page', or 'none' (static glow). */
export const copperRenderer = (page: Page) => page.locator('[data-ribbons]').getAttribute('data-renderer');

/**
 * Runs `fn` before the copper starts, both on the page and inside its worker: the worker's real script is fetched and
 * `fn` is put in front of it. Write `fn` for either place (globalThis, not window).
 */
export async function beforeCopper(page: Page, fn: () => void) {
  const source = `(${fn.toString()})();\n`;
  await page.addInitScript(source);
  await page.route(/\/turbopack-worker-[^/]*\.js/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: source + (await response.text()) });
  });
}

/** Makes the browser look as if it can't hand a canvas to a worker, so the copper draws on the page. */
export const drawOnPage = (page: Page) =>
  page.addInitScript(() => {
    delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>).transferControlToOffscreen;
  });
