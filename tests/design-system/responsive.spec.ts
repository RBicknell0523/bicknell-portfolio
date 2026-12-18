import { expect, test } from '@playwright/test';
import { DS, seedStorage, THEMES, WIDTHS } from '../helpers';

test.describe('responsive layout', () => {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      test(`no overflow, clipped headings or broken grid (${theme}, ${width}px)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await seedStorage(page, 'localStorage', 'theme', theme);
        await page.goto(DS);
        const r = await page.evaluate(() => {
          const doc = document.documentElement;
          const headings = [...document.querySelectorAll('h1, h2')].map((h) => {
            const b = h.getBoundingClientRect();
            return { text: h.textContent?.trim().slice(0, 20), left: b.left, right: b.right, overflow: h.scrollWidth > h.clientWidth + 1 };
          });
          const grid = document.querySelector('.grid-site');
          const container = document.querySelector('main .max-w-site');
          return {
            overflowX: doc.scrollWidth > doc.clientWidth,
            badHeadings: headings.filter((h) => h.left < -1 || h.right > doc.clientWidth + 1 || h.overflow),
            columns: grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0,
            // In rem: 90rem is 1440px, and more on large screens, where the whole page scales up.
            containerRem: container ? container.getBoundingClientRect().width / parseFloat(getComputedStyle(doc).fontSize) : 0,
          };
        });
        expect(r.overflowX).toBe(false);
        expect(r.badHeadings).toEqual([]);
        expect(r.columns).toBe(width >= 1024 ? 12 : width >= 768 ? 8 : 4);
        expect(r.containerRem).toBeLessThanOrEqual(90.01);
      });
    }
  }

  test('keyword swaps cause no layout shift', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(DS);
    await page.waitForTimeout(2000);
    const start = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    await page.waitForTimeout(6000); // two swaps
    const end = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(end - start).toBe(0);
  });

  for (const width of [390, 1440]) {
    test(`late fonts (2.5s) keep CLS under 0.1 (${width}px)`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'layout-shift entries are Chromium-only');
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(() => {
        (window as unknown as { __cls: number }).__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.route(/\.woff2(\?|$)/, async (route) => {
        await new Promise((r) => setTimeout(r, 2500));
        await route.continue().catch(() => {});
      });
      await page.goto(DS, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4500);
      const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
      test.info().annotations.push({ type: 'cls', description: cls.toFixed(4) });
      expect(cls).toBeLessThan(0.1);
    });
  }

  for (const z of [
    { label: '200%', width: 640, height: 360 },
    { label: '400%', width: 320, height: 180 },
  ]) {
    test(`reflow without horizontal scrolling at ${z.label} zoom`, async ({ page }) => {
      await page.setViewportSize({ width: z.width, height: z.height });
      await page.goto(DS);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  }
});
