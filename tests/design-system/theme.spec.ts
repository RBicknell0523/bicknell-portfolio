import { expect, test } from '@playwright/test';
import { blockStorage, DS, failHydration, htmlState, OBSIDIAN, PAPER, seedStorage } from '../helpers';

const toggle = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /^Theme:/ });

test.describe('theme', () => {
  for (const scheme of ['dark', 'light'] as const) {
    test(`system preference follows the OS (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(DS);
      const s = await htmlState(page);
      expect(s.theme).toBe(scheme);
      expect(s.pref).toBe('system');
      expect(s.background).toBe(scheme === 'dark' ? OBSIDIAN : PAPER);
    });
  }

  for (const stored of ['dark', 'light'] as const) {
    test(`explicit ${stored} overrides the OS and syncs theme-color`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: stored === 'dark' ? 'light' : 'dark' });
      await seedStorage(page, 'localStorage', 'theme', stored);
      await page.goto(DS);
      await expect(page.locator('html')).toHaveAttribute('data-theme', stored);
      await expect(page.locator('html')).toHaveAttribute('data-theme-pref', stored);
      const want = stored === 'dark' ? '#060608' : '#f5f2ed';
      await expect.poll(async () => (await htmlState(page)).themeColor.every((c) => c === want)).toBe(true);
    });
  }

  test('an explicit choice persists across reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(DS);
    await toggle(page).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    expect((await htmlState(page)).theme).toBe('light');
    expect((await htmlState(page)).pref).toBe('light');
  });

  test('rapid switching lands on the right state', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(DS);
    const button = toggle(page);
    await expect(button).toHaveAccessibleName('Theme: System. Switch to Light');
    for (let i = 0; i < 7; i++) await button.click({ delay: 0 });
    // system -> light -> dark -> system (x2) -> light
    await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'light');
    await expect(button).toHaveAccessibleName('Theme: Light. Switch to Dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
  });

  test('OS changes apply on System and are ignored after an explicit choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(DS);
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect.poll(async () => (await htmlState(page)).themeColor[0]).toBe('#f5f2ed');
    await toggle(page).click(); // light (explicit)
    await toggle(page).click(); // dark (explicit)
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('an invalid stored value falls back to System', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await seedStorage(page, 'localStorage', 'theme', 'purple');
    await page.goto(DS);
    const s = await htmlState(page);
    expect(s.pref).toBe('system');
    expect(s.theme).toBe('light');
  });

  const blocked = [['localStorage'], ['sessionStorage'], ['localStorage', 'sessionStorage']] as const;
  for (const kinds of blocked) {
    test(`theme follows the OS with ${kinds.join(' and ')} blocked`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await blockStorage(page, [...kinds]);
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(DS);
      expect((await htmlState(page)).theme).toBe('light');
      // The toggle still works for this page view.
      await toggle(page).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'light');
      await toggle(page).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(errors).toEqual([]);
    });
  }

  test('first paint has the right theme before React runs', async ({ page }) => {
    await failHydration(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(DS, { waitUntil: 'domcontentloaded' });
    expect((await htmlState(page)).background).toBe(PAPER);
  });

  test('first paint honours a stored choice before React runs', async ({ page }) => {
    await failHydration(page);
    await seedStorage(page, 'localStorage', 'theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(DS, { waitUntil: 'domcontentloaded' });
    expect((await htmlState(page)).background).toBe(OBSIDIAN);
  });
});
