import { expect, test, type Page } from '@playwright/test';
import { copperStats, PREVIEW } from '../helpers';

/* Phase 06: phones, tablets, short screens and touch. Findings are numbered as in docs/portfolio-2/phase-06.md. */

const CASE = `/work/liquid-mirror`;
const box = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
  });
const settle = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const lit = async (page: Page) => (await copperStats(page)).lit;

test.describe('every size', () => {
  for (const [width, height] of [[320, 568], [390, 844], [667, 375], [844, 390], [768, 1024], [1024, 600], [1280, 800], [1440, 900]]) {
    test(`nothing runs off the side at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const url of [PREVIEW, CASE]) {
        await page.goto(url);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe('short screens (findings 1 to 5)', () => {
  for (const [width, height] of [[667, 375], [844, 390], [932, 430]]) {
    test(`a phone on its side shows the name, headline and main button at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(PREVIEW);
      expect((await box(page, '[data-sticky-header] .relative.flex')).height).toBeLessThanOrEqual(60);
      expect((await box(page, '#hero-h')).bottom).toBeLessThanOrEqual(height);
      expect((await box(page, '[data-hero-actions] a')).bottom).toBeLessThanOrEqual(height);
    });
  }

  /* Codex delta review, 2026-12-21: with Reduce Motion the control's note made it taller, and at 667 x 375 it covered
     the bottom of Download Résumé by about 6 px. The control must clear every hero button and text, with motion either way. */
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    for (const [width, height] of [[667, 375], [740, 360], [844, 390], [932, 430], [1024, 600], [1280, 600], [1440, 900], [390, 844]]) {
      test(`Pause motion covers nothing in the hero at ${width} x ${height}, motion ${reducedMotion}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await page.setViewportSize({ width, height });
        await page.goto(PREVIEW);
        await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
        await settle(page);
        const hits = await page.evaluate(() => {
          const pause = [...document.querySelectorAll('[data-hero] button[aria-pressed]')].find((b) => /Pause motion/.test(b.textContent ?? ''));
          const c = pause!.parentElement!.getBoundingClientRect();
          return [...document.querySelectorAll('[data-hero-actions] a, #hero-h, [data-hero-id], [data-clearing]')]
            .map((e) => ({ name: e.textContent!.trim().slice(0, 30), r: e.getBoundingClientRect() }))
            .filter(({ r }) => r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top)
            .map(({ name, r }) => `${name}: ${Math.round(r.bottom - c.top)} px`);
        });
        expect(hits).toEqual([]);
      });
    }
  }

  test('a phone on its side shows the case study title on the first screen', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(CASE);
    expect((await box(page, '#case-h')).bottom).toBeLessThanOrEqual(390);
  });

  for (const [width, height] of [[1024, 600], [1280, 600], [1366, 768], [1280, 800]]) {
    test(`a short laptop keeps both hero buttons on the first screen at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(PREVIEW);
      expect((await box(page, '[data-hero-actions]')).bottom).toBeLessThanOrEqual(height);
    });
  }

  test('the whole of Explore My Work takes a press on a short window', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(PREVIEW);
    await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
    const link = await box(page, '[data-hero-actions] a');
    const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[data-hero-actions] a'), [link.left + 40, link.bottom - 3]);
    expect(hit).toBe(true);
  });

  test('the desktop headline keeps its size on a tall screen (about 100px since the wording change in Phase 08)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PREVIEW);
    await expect(page.locator('#hero-h')).toHaveCSS('font-size', /^99\.6/);
  });

  test('the menu scrolls inside itself when the screen is too short, and every control stays reachable', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 340 });
    await page.goto(PREVIEW);
    await page.locator('summary', { hasText: 'Menu' }).click();
    const panel = page.locator('[data-menu-panel]');
    expect((await box(page, '[data-menu-panel]')).bottom).toBeLessThanOrEqual(340);
    expect(await panel.evaluate((n) => n.scrollHeight > n.clientHeight)).toBe(true);
    const pause = panel.getByRole('button', { name: 'Pause motion' });
    await pause.scrollIntoViewIfNeeded();
    await expect(pause).toBeInViewport();
    await expect(panel.getByRole('link', { name: 'Résumé' })).toBeAttached();
  });
});

test.describe('phones (findings 6, 9, 10)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the copper sits behind the headline from the first screen', async ({ page }) => {
    await page.goto(PREVIEW);
    const hero = await box(page, '[data-hero]');
    const canvas = await box(page, '[data-ribbons] canvas');
    expect(canvas.top).toBeLessThanOrEqual(hero.top);
    expect(canvas.height).toBeGreaterThanOrEqual(hero.height - 1);
    // The headline gets its shade in the page color, so the letters stay readable over the metal.
    expect(await page.locator('[data-hero-main]').evaluate((e) => getComputedStyle(e, '::before').content)).not.toBe('none');
  });

  test('the case study picture runs edge to edge, with no empty screen above it', async ({ page }) => {
    for (const slug of ['liquid-mirror', 'era-lms', 'legacy-leaders-7', 'dark-horde', 'portfolio-2']) {
      await page.goto(`/work/${slug}`);
      const opening = await box(page, '#opening');
      await page.evaluate((y) => scrollTo(0, y + scrollY - 200), opening.top);
      await settle(page);
      const picture = await box(page, '[data-case-main]');
      expect(picture.width, slug).toBeGreaterThanOrEqual(390 * 0.9);
      expect(picture.top, slug).toBeLessThanOrEqual(260);
    }
  });

  test('Capabilities keeps its picture and text together', async ({ page }) => {
    await page.goto(`${PREVIEW}#capabilities`);
    const story = await page.locator('[data-story]').evaluate((e) => e.getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => scrollTo(0, y + 10), story);
    await settle(page);
    const picture = await box(page, '[data-story-picture]');
    const text = await box(page, '[data-story-text]');
    expect(text.top - picture.bottom).toBeLessThanOrEqual(32);
  });
});

test.describe('touch (findings 7, 8, 11)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('tap targets are at least 44 by 44', async ({ page }) => {
    await page.goto(PREVIEW);
    for (const link of await page.getByRole('navigation', { name: 'Footer' }).getByRole('link').all()) {
      const r = await link.boundingBox();
      expect(r!.width, (await link.textContent()) ?? undefined).toBeGreaterThanOrEqual(44);
      expect(r!.height).toBeGreaterThanOrEqual(44);
    }
    await page.locator('#capabilities').scrollIntoViewIfNeeded();
    for (const step of await page.locator('[data-story-steps] button').all()) {
      const r = await step.boundingBox();
      expect(r!.width).toBeGreaterThanOrEqual(44);
      expect(r!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('Pause motion is in the menu and keeps in step with the hero control', async ({ page }) => {
    await page.goto(PREVIEW);
    await page.locator('summary', { hasText: 'Menu' }).click();
    const inMenu = page.locator('[data-menu-panel]').getByRole('button', { name: 'Pause motion' });
    const inHero = page.locator('[data-hero]').getByRole('button', { name: 'Pause motion' });
    await inMenu.click();
    await expect(inMenu).toHaveAttribute('aria-pressed', 'true');
    await expect(inHero).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
    await page.goto(CASE);
    await page.locator('summary', { hasText: 'Menu' }).click();
    await expect(page.locator('[data-menu-panel]').getByRole('button', { name: 'Pause motion' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('a finger lights the copper softly, lets go when lifted, and never stops a swipe', async ({ page, browserName, context }) => {
    test.skip(browserName !== 'chromium', 'touch is sent through the Chromium DevTools protocol');
    await page.goto(PREVIEW);
    await expect(page.locator('[data-ribbons]')).toHaveAttribute('data-ribbons', 'ready', { timeout: 15_000 });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 300 }] });
    await expect.poll(() => lit(page)).toBeGreaterThan(0.3);
    expect(await lit(page)).toBeLessThanOrEqual(0.6);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => lit(page)).toBeLessThan(0.05);
    await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 600, yDistance: -400, speed: 1200 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThanOrEqual(390);
  });

  test('with motion paused, a touch draws nothing', async ({ page, browserName, context }) => {
    test.skip(browserName !== 'chromium', 'touch is sent through the Chromium DevTools protocol');
    await page.goto(PREVIEW);
    await expect(page.locator('[data-ribbons]')).toHaveAttribute('data-ribbons', 'ready', { timeout: 15_000 });
    await page.locator('[data-hero]').getByRole('button', { name: 'Pause motion' }).click();
    const frame = async () => (await copperStats(page)).frame;
    const before = await frame();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 600 }] });
    await page.waitForTimeout(600);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await frame()).toBe(before);
  });
});
