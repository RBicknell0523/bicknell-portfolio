import { expect, test, type Page } from '@playwright/test';
import { activeKeyword, blockStorage, DS, htmlState, seedStorage } from '../helpers';

const pauseButton = (page: Page) => page.getByRole('button', { name: 'Pause motion' });

async function keywordMoves(page: Page, ms = 3600) {
  const before = await activeKeyword(page);
  await page.waitForTimeout(ms);
  return (await activeKeyword(page)) !== before;
}

test.describe('motion preference', () => {
  test('one shared change listener per media query, however many consumers (F07)', async ({ page }) => {
    // Count live 'change' listeners per media query string, for every MediaQueryList created.
    await page.addInitScript(() => {
      const counts: Record<string, number> = {};
      (window as unknown as { __mqCounts: Record<string, number> }).__mqCounts = counts;
      const add = MediaQueryList.prototype.addEventListener;
      const remove = MediaQueryList.prototype.removeEventListener;
      MediaQueryList.prototype.addEventListener = function (this: MediaQueryList, type: string, ...rest: unknown[]) {
        if (type === 'change') counts[this.media] = (counts[this.media] ?? 0) + 1;
        return (add as (...a: unknown[]) => void).call(this, type, ...rest);
      } as typeof add;
      MediaQueryList.prototype.removeEventListener = function (this: MediaQueryList, type: string, ...rest: unknown[]) {
        if (type === 'change') counts[this.media] = (counts[this.media] ?? 0) - 1;
        return (remove as (...a: unknown[]) => void).call(this, type, ...rest);
      } as typeof remove;
    });
    await page.goto(DS);
    await expect(page.locator('html')).toHaveClass(/entered/);
    const counts = await page.evaluate(() => (window as unknown as { __mqCounts: Record<string, number> }).__mqCounts);
    // The page has several motion consumers (keyword, sheen, pause control) and theme consumers.
    expect(counts['(prefers-reduced-motion: reduce)']).toBe(1);
    expect(counts['(prefers-color-scheme: dark)']).toBe(1);
  });

  test('reduced motion before load: paused, control explains why, keyword still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(DS);
    const s = await htmlState(page);
    expect(s.paused).toBe(true);
    expect(s.motionOk).toBe(false);
    const button = pauseButton(page);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText('Reduced by your system setting')).toBeVisible();
    // Playwright refuses to click aria-disabled controls, so press it from the keyboard instead:
    // it stays focusable (so the note is announced) and the press must change nothing.
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(await keywordMoves(page)).toBe(false);
  });

  test('reduced motion turned on then off after load, with no user choice', async ({ page }) => {
    await page.goto(DS);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('html')).not.toHaveClass(/motion-paused/);
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'false');
    expect(await keywordMoves(page)).toBe(true);
  });

  test('a user pause survives the OS setting changing (F02)', async ({ page }) => {
    await page.goto(DS);
    await pauseButton(page).click();
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForTimeout(200);
    const s = await htmlState(page);
    expect(s.paused).toBe(true);
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(pauseButton(page)).not.toHaveAttribute('aria-disabled', 'true');
    expect(await keywordMoves(page)).toBe(false);
  });

  test('pause and resume, each persisting across reload', async ({ page }) => {
    await page.goto(DS);
    const button = pauseButton(page);
    await button.click();
    await page.reload();
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    expect((await htmlState(page)).paused).toBe(true);
    await pauseButton(page).click();
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'false');
    expect(await keywordMoves(page)).toBe(true);
  });

  test('a stored pause is honoured before React runs', async ({ page }) => {
    await seedStorage(page, 'sessionStorage', 'motion-paused', '1');
    await page.goto(DS, { waitUntil: 'domcontentloaded' });
    expect((await htmlState(page)).paused).toBe(true);
  });

  test('an invalid stored pause value means not paused', async ({ page }) => {
    await seedStorage(page, 'sessionStorage', 'motion-paused', 'yes');
    await page.goto(DS);
    expect((await htmlState(page)).paused).toBe(false);
  });

  test('pause works for the page view with session storage blocked', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await blockStorage(page, ['sessionStorage']);
    await page.goto(DS);
    await pauseButton(page).click();
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  test('keyword rotates, with only one word visible once settled', async ({ page }) => {
    await page.goto(DS);
    expect(await keywordMoves(page)).toBe(true);
    await page.waitForTimeout(900); // let the 720ms swap finish
    const visible = await page.evaluate(() => [...document.querySelectorAll('.kw > span')].filter((s) => getComputedStyle(s).visibility === 'visible').length);
    expect(visible).toBe(1);
  });

  test('keyword swap never shows two words at once, and never fades them', async ({ page }) => {
    await page.goto(DS);
    const result = await page.evaluate(
      () =>
        new Promise<{ words: number; most: number; moved: boolean; faded: boolean }>((resolve) => {
          const spans = [...document.querySelectorAll<HTMLElement>('.kw > span')];
          const box = document.querySelector('.kw')!;
          const seen = new Set<number>();
          let most = 0;
          let moved = false;
          let faded = false;
          const start = performance.now();
          const tick = () => {
            const edge = box.getBoundingClientRect();
            const inView = spans.filter((s) => {
              const r = s.getBoundingClientRect();
              // More than one pixel inside the clipped box counts as showing.
              return getComputedStyle(s).visibility === 'visible' && Math.min(r.bottom, edge.bottom) - Math.max(r.top, edge.top) > 1;
            });
            inView.forEach((s) => seen.add(spans.indexOf(s)));
            most = Math.max(most, inView.length);
            moved ||= inView.some((s) => getComputedStyle(s).transform !== 'none');
            faded ||= spans.some((s) => getComputedStyle(s).opacity !== '1');
            if (performance.now() - start < 7000) requestAnimationFrame(tick);
            else resolve({ words: seen.size, most, moved, faded });
          };
          tick();
        }),
    );
    expect(result.words).toBeGreaterThanOrEqual(2);
    expect(result.moved, 'the swap was sampled while moving').toBe(true);
    expect(result.most).toBe(1);
    expect(result.faded).toBe(false);
  });

  test('keyword stops while the tab is hidden', async ({ page }) => {
    await page.goto(DS);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await keywordMoves(page)).toBe(false);
  });

  test('the sheen animation follows the effective state', async ({ page }) => {
    await page.goto(DS);
    const sheen = () => page.evaluate(() => getComputedStyle(document.querySelector('.metal-sheen')!).animationName);
    expect(await sheen()).toBe('metal-sheen');
    await pauseButton(page).click();
    expect(await sheen()).toBe('none');
  });
});
