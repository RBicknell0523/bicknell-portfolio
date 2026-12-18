import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { contrast, DS, rgb, seedStorage, THEMES } from '../helpers';

const AXE_PATH = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function runAxe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async (tags) => {
    // @ts-expect-error axe is injected above
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return res.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);
  }, AXE_TAGS);
}

async function revealAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
}

/** Tabs through the page and returns what each stop looks like while focused. */
async function tabStops(page: Page, max = 40) {
  const stops: { name: string; outlineStyle: string; outlineWidth: number; outlineColor: string; outlineTransition: boolean; bg: string; box: { top: number; bottom: number; width: number; height: number } }[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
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

test.describe('accessibility', () => {
  for (const theme of THEMES) {
    for (const width of [390, 1440]) {
      test(`axe: no violations (${theme}, ${width}px)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await seedStorage(page, 'localStorage', 'theme', theme);
        await page.goto(DS);
        await revealAll(page);
        expect(await runAxe(page)).toEqual([]);
      });
    }

    test(`every keyboard stop shows a real outline with 3:1 contrast (${theme})`, async ({ page }) => {
      await seedStorage(page, 'localStorage', 'theme', theme);
      await page.goto(DS);
      const stops = await tabStops(page);
      expect(stops.length).toBeGreaterThan(8);
      for (const s of stops) {
        expect.soft(s.outlineTransition, `${s.name} outline-color must not transition`).toBe(false);
        expect.soft(s.outlineStyle, s.name).not.toBe('none');
        expect.soft(s.outlineWidth, s.name).toBeGreaterThanOrEqual(2);
        expect.soft(contrast(rgb(s.outlineColor), rgb(s.bg)), `${s.name} outline vs ${s.bg}`).toBeGreaterThanOrEqual(3);
      }
    });
  }

  test('focus stays visible in forced-colors mode', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'forced-colors emulation is Chromium-only in Playwright');
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(DS);
    for (const s of await tabStops(page)) {
      expect.soft(s.outlineStyle, s.name).not.toBe('none');
      expect.soft(s.outlineWidth, s.name).toBeGreaterThanOrEqual(1);
    }
  });

  test('pause control: stable name, pressed state, Enter and Space', async ({ page }) => {
    await page.goto(DS);
    const button = page.getByRole('button', { name: 'Pause motion' });
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).toHaveAccessibleName('Pause motion');
    await expect(button.locator('[data-motion-state]')).toHaveText('Paused'); // visible state text, not only the icon
    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(button).toHaveAccessibleName('Pause motion');
    await expect(button.locator('[data-motion-state]')).toHaveText('Playing');
  });

  test('heading structure: one h1, no skipped levels', async ({ page }) => {
    await page.goto(DS);
    const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  test('form fields have labels', async ({ page }) => {
    await page.goto(DS);
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Message')).toBeVisible();
  });

  test('interactive targets are at least 24 by 24px (WCAG 2.5.8)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(DS);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])')]
        .map((el) => ({ el: el.outerHTML.slice(0, 60), r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 24 || r.height < 24))
        .map(({ el }) => el),
    );
    expect(small).toEqual([]);
  });

  // 2.4.11 focus not obscured: zoom levels on a 1280x720 screen, plus the sm breakpoint edges.
  const zooms = [
    { label: '100%', width: 1280, height: 720 },
    { label: '150%', width: 853, height: 480 },
    { label: '200%', width: 640, height: 360 },
    { label: '400%', width: 320, height: 180 },
    { label: '639px', width: 639, height: 700 },
    { label: '641px', width: 641, height: 700 },
  ];
  for (const z of zooms) {
    test(`focused controls are never hidden under the sticky header (${z.label})`, async ({ page }) => {
      await page.setViewportSize({ width: z.width, height: z.height });
      await page.goto(DS);
      const stops = await tabStops(page);
      const header = await page.evaluate(() => {
        const h = document.querySelector('header');
        if (!h || getComputedStyle(h).position !== 'sticky') return 0;
        return h.getBoundingClientRect().bottom;
      });
      for (const s of stops.slice(2)) {
        expect.soft(s.box.top, `${s.name} top vs header bottom ${header}`).toBeGreaterThanOrEqual(header - 0.5);
      }
    });
  }

  test('anchor navigation lands below the sticky header', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${DS}#controls`);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const h = document.querySelector('header')!;
      const sticky = getComputedStyle(h).position === 'sticky';
      return { headerBottom: sticky ? h.getBoundingClientRect().bottom : 0, targetTop: document.getElementById('controls-h')!.getBoundingClientRect().top };
    });
    expect(r.targetTop).toBeGreaterThanOrEqual(r.headerBottom);
  });

  // Codex re-reviews: the header wraps (up to 140px) at tablet widths, more under reduced motion
  // because of the pause control's note. Sticky viewports at several sizes, both motion settings.
  const stickyViewports = [
    { width: 768, height: 550 },
    { width: 768, height: 1024 },
    { width: 900, height: 1024 },
    { width: 1024, height: 1024 },
    { width: 1440, height: 1024 },
  ];
  for (const { width, height } of stickyViewports) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      test(`focus stays clear of the sticky header at ${width}x${height} (reduced motion: ${reducedMotion})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await page.setViewportSize({ width, height });
        const measure = () =>
          page.evaluate(() => {
            const h = document.querySelector('header')!;
            const sticky = getComputedStyle(h).position === 'sticky';
            const f = document.getElementById('ds-name')!.getBoundingClientRect();
            return { sticky, headerBottom: h.getBoundingClientRect().bottom, top: f.top };
          });

        // 1. Initial fragment landing, before any key press (second re-review: the browser scrolls
        //    before the header is measured, and Tab + Shift+Tab used to hide the problem).
        await page.goto(`${DS}#ds-name`);
        await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--sticky-offset'))).not.toBe('');
        await page.waitForTimeout(150);
        const landing = await measure();
        if (landing.sticky) expect(landing.top, `initial landing: field top vs header bottom ${landing.headerBottom}`).toBeGreaterThanOrEqual(landing.headerBottom);

        // 2. First re-review sequence: Tab forward, Shift+Tab back.
        await page.locator('#ds-name').focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        await page.waitForTimeout(100);
        expect(await page.evaluate(() => document.activeElement?.id)).toBe('ds-name');
        const back = await measure();
        if (back.sticky) expect(back.top, `after Shift+Tab: field top vs header bottom ${back.headerBottom}`).toBeGreaterThanOrEqual(back.headerBottom);

        // 3. Every tab stop from the top of the page.
        await page.goto(DS);
        const stops = await tabStops(page);
        const headerBottom = await page.evaluate(() => {
          const h = document.querySelector('header')!;
          return getComputedStyle(h).position === 'sticky' ? h.getBoundingClientRect().bottom : 0;
        });
        for (const s of stops.slice(2)) {
          expect.soft(s.box.top, `${s.name} top vs header bottom ${headerBottom}`).toBeGreaterThanOrEqual(headerBottom - 0.5);
        }
      });
    }
  }

  // Third re-review: the fragment is visitor-controlled input. Malformed percent-encoding once threw
  // inside StickyHeaderOffset and replaced the whole preview with the error page.
  for (const { label, hash, target } of [
    { label: 'percent-encoded id', hash: '#%64s-name', target: 'ds-name' },
    { label: 'unknown id', hash: '#wrong', target: null },
    { label: 'lone percent sign', hash: '#100%', target: null },
    { label: 'truncated UTF-8 sequence', hash: '#%E0%A4%A', target: null },
  ]) {
    test(`URL fragment is handled safely: ${label} (${hash})`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto(`${DS}${hash}`);
      // The header was measured, so the fragment code has run; the page is still the preview.
      await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--sticky-offset'))).toMatch(/^[1-9]\d*px$/);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#ds-name')).toBeAttached();
      if (target) {
        await expect
          .poll(() =>
            page.evaluate((id) => {
              const top = document.getElementById(id)!.getBoundingClientRect().top;
              return top >= document.querySelector('header')!.getBoundingClientRect().bottom && top < window.innerHeight;
            }, target),
          )
          .toBe(true);
      } else {
        expect(await page.evaluate(() => window.scrollY), 'no target, so no scrolling').toBe(0);
      }
      expect(errors).toEqual([]);
    });
  }

  test('headings copy as single text, with clean accessible names (A6)', async ({ page }) => {
    await page.goto(DS);
    const h = page.locator('#controls-h');
    await expect(h).toHaveAccessibleName('Copper and controls');
    // innerText applies text-transform (uppercase display type), so compare case-insensitively.
    expect((await h.innerText()).replace(/\s+/g, ' ').trim().toLowerCase()).toBe('copper and controls');
    expect(await h.evaluate((el) => getComputedStyle(el).userSelect)).not.toBe('none');
  });
});
