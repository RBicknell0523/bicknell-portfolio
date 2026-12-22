import { expect, test } from '@playwright/test';
import { activeKeyword, blockStorage, delayHydration, DS, failHydration, heroOpacity, htmlState, PAPER } from '../helpers';

/*
  F01 and A1: initialisation must never leave content hidden or ignore reduced motion,
  whatever fails (storage, hydration, JavaScript itself).
*/
const storageCases = [[], ['localStorage'], ['sessionStorage'], ['localStorage', 'sessionStorage']] as const;

test.describe('initialisation failures', () => {
  for (const kinds of storageCases) {
    const label = kinds.length ? kinds.join(' + ') + ' blocked' : 'storage available';

    test(`${label}, hydration fails: content visible within 3.5s`, async ({ page }) => {
      await blockStorage(page, [...kinds]);
      await failHydration(page);
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(DS, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3500);
      expect(await heroOpacity(page)).toBe(1);
      expect((await htmlState(page)).background).toBe(PAPER);
    });

    test(`${label}, reduced motion: motion stays paused`, async ({ page }) => {
      await blockStorage(page, [...kinds]);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(DS);
      const s = await htmlState(page);
      expect(s.paused).toBe(true);
      expect(s.motionOk).toBe(false);
      const before = await activeKeyword(page);
      await page.waitForTimeout(3600);
      expect(await activeKeyword(page)).toBe(before);
    });
  }

  test('late hydration (5s) does not hide or replay content after recovery', async ({ page }) => {
    await delayHydration(page, 5000);
    await page.goto(DS, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3500);
    expect(await heroOpacity(page)).toBe(1);
    // Sample through hydration: opacity must never drop again.
    let lowest = 1;
    for (let i = 0; i < 30; i++) {
      lowest = Math.min(lowest, await heroOpacity(page));
      await page.waitForTimeout(150);
    }
    expect(lowest).toBe(1);
    expect((await htmlState(page)).motionOk).toBe(false);
  });

  test('normal load runs the entrance', async ({ page }) => {
    await page.goto(DS);
    await expect(page.locator('html')).toHaveClass(/motion-ok/);
    await expect(page.locator('html')).toHaveClass(/entered/);
    await expect.poll(() => heroOpacity(page)).toBe(1);
  });

  test('hero entrance runs without JavaScript chunks, before the 3s failsafe (LCP not gated on hydration)', async ({ page }) => {
    await failHydration(page);
    await page.goto(DS);
    // The entrance is a CSS animation armed by the head script: it must finish while the
    // failsafe has not fired yet, i.e. motion-ok is still set and nothing hydrated.
    await expect.poll(() => heroOpacity(page), { timeout: 2500 }).toBe(1);
    const s = await htmlState(page);
    expect(s.motionOk).toBe(true);
    expect(s.entered).toBe(false);
  });

  test('hero headline (the LCP element) is fully opaque from first paint', async ({ page }) => {
    // Record the headline's opacity on every frame from the first one until the entrance ends.
    await page.addInitScript(() => {
      const w = window as unknown as { __h1Opacity: number[] };
      w.__h1Opacity = [];
      const tick = () => {
        const h = document.getElementById('hero-h');
        if (h) w.__h1Opacity.push(Number(getComputedStyle(h).opacity));
        if (!document.documentElement.classList.contains('entered')) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.goto(DS);
    await expect(page.locator('html')).toHaveClass(/entered/);
    const samples = await page.evaluate(() => (window as unknown as { __h1Opacity: number[] }).__h1Opacity);
    expect(samples.length).toBeGreaterThan(3);
    expect(Math.min(...samples)).toBe(1);
  });

  test('toggling OS reduced motion after the entrance does not replay it', async ({ page }) => {
    await page.goto(DS);
    await expect(page.locator('html')).toHaveClass(/entered/);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).not.toHaveClass(/motion-ok/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('html')).toHaveClass(/motion-ok/);
    let lowest = 1;
    for (let i = 0; i < 8; i++) {
      lowest = Math.min(lowest, await heroOpacity(page));
      await page.waitForTimeout(60);
    }
    expect(lowest).toBe(1);
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('all content is visible and readable', async ({ page }) => {
    await page.goto(DS);
    expect(await heroOpacity(page)).toBe(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/Engineering digital experiences/i);
    const chars = await page.evaluate(() => document.body.innerText.length);
    expect(chars).toBeGreaterThan(3000);
  });

  for (const scheme of ['dark', 'light'] as const) {
    test(`theme follows the OS (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(DS);
      expect((await htmlState(page)).background).toBe(scheme === 'light' ? PAPER : 'rgb(6, 6, 8)');
    });
  }
});
