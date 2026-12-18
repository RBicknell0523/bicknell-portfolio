import { expect, test, type Page } from '@playwright/test';
import { activeKeyword, blockStorage, DS, htmlState, seedStorage } from '../helpers';

const pauseButton = (page: Page) => page.getByRole('button', { name: 'Pause motion' });

async function keywordMoves(page: Page, ms = 3600) {
  const before = await activeKeyword(page);
  await page.waitForTimeout(ms);
  return (await activeKeyword(page)) !== before;
}

test.describe('motion preference', () => {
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
    await page.waitForTimeout(900); // let the 600ms swap finish
    const visible = await page.evaluate(() => [...document.querySelectorAll('.kw > span')].filter((s) => Number(getComputedStyle(s).opacity) > 0.01).length);
    expect(visible).toBe(1);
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
