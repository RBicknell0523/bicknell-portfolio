import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { homeProjectPath, projects } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';
import { blockStorage, PREVIEW, seedStorage } from '../helpers';

/*
  Phase 05 closeout (docs/portfolio-2/refinement-5.md): pages restored by Back and Forward from the browser's
  back-forward cache, as they were left. Theme and pause may have changed on another page in the meantime.

  Playwright's own browsers never restore a page from that cache: its Chromium is started with the cache switched
  off, and its Firefox and WebKit builds reload instead, even for a plain two-page site. These tests therefore run
  in the installed Google Chrome with the cache on, and every one first checks that the page really came back from
  the cache: a page that was loaded again fails the test instead of passing it by accident.
*/

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  join(process.env.LOCALAPPDATA ?? '', 'Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/opt/google/chrome/chrome',
].some((path) => existsSync(path));

declare global {
  interface Window {
    restored?: boolean;
    firstFrame?: { theme?: string; paused: boolean };
    revealed?: { ran: boolean };
    tides?: number;
  }
}

test.skip(({ browserName }) => browserName !== 'chromium', 'only Chrome restores pages from the cache under test');
test.skip(!CHROME, 'Google Chrome is not installed: Playwright’s own browsers never restore a page from the cache');
test.use({ channel: 'chrome', launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });

const [first] = projects;
const firstPath = caseStudyPath(first.id);
const openFirst = `#${first.id} a[href="${firstPath}"]`;
const themeButton = (page: Page) => page.getByRole('button', { name: /^Theme:/ });
// The visible one: the closed menu holds a second copy (Phase 06).
const pauseButton = (page: Page) => page.locator('button[aria-pressed]:visible').filter({ hasText: /motion/i });
const html = (page: Page) => page.locator('html');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('pagehide', () => (window.restored = false));
    addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      window.restored = true;
      // What the first frame after the restore shows: a stale theme here would be a visible flash.
      requestAnimationFrame(() => {
        const root = document.documentElement;
        window.firstFrame = { theme: root.dataset.theme, paused: root.classList.contains('motion-paused') };
      });
    });
    addEventListener('pagereveal', (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition;
      const revealed = { ran: !!transition };
      window.revealed = revealed;
      transition?.ready.catch(() => (revealed.ran = false));
    });
  });
});

/** Goes back or forward and checks that the page came back from the cache, not from a new load. */
async function restore(page: Page, way: 'back' | 'forward', path: string) {
  await (way === 'back' ? page.goBack({ waitUntil: 'commit' }) : page.goForward({ waitUntil: 'commit' }));
  await page.waitForURL(`**${path}`, { waitUntil: 'commit' });
  await expect.poll(() => page.evaluate(() => window.restored ?? 'loaded again'), { message: 'the page came back from the cache' }).toBe(true);
  await page.waitForFunction(() => window.firstFrame);
  await page.evaluate(() => delete window.firstFrame);
}

const settled = (page: Page) => page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);

for (const [from, to, seeded] of [
  ['dark', 'light', null],
  ['light', 'dark', 'light'],
] as const) {
  test(`a theme chosen on another page is shown at once on a restored page (${from} to ${to})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    if (seeded) await seedStorage(page, 'localStorage', 'theme', seeded);
    await page.goto(homeProjectPath(first));
    await settled(page);
    await expect(html(page)).toHaveAttribute('data-theme', from);
    const scroll = await page.evaluate(() => scrollY);
    await page.locator(openFirst).click();
    await page.waitForURL(`**${firstPath}`);
    await settled(page);
    await themeButton(page).click();
    await expect(html(page)).toHaveAttribute('data-theme', to);

    await page.goBack({ waitUntil: 'commit' });
    await page.waitForURL(`**${homeProjectPath(first)}`, { waitUntil: 'commit' });
    await expect.poll(() => page.evaluate(() => window.restored ?? 'loaded again'), { message: 'the page came back from the cache' }).toBe(true);
    await page.waitForFunction(() => window.firstFrame);
    expect((await page.evaluate(() => window.firstFrame))!.theme, 'theme in the first frame shown').toBe(to);
    await expect(html(page)).toHaveAttribute('data-theme', to);
    await expect(themeButton(page)).toHaveAccessibleName(new RegExp(`^Theme: ${to === 'light' ? 'Light' : 'Dark'}\\.`));
    expect(Math.abs((await page.evaluate(() => scrollY)) - scroll), 'scroll position kept').toBeLessThan(3);

    await restore(page, 'forward', firstPath);
    await expect(html(page)).toHaveAttribute('data-theme', to);
    await expect(themeButton(page)).toHaveAccessibleName(new RegExp(`^Theme: ${to === 'light' ? 'Light' : 'Dark'}\\.`));
  });
}

test('System theme follows the computer’s theme when it changed while the page was away', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(homeProjectPath(first));
  await settled(page);
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await page.emulateMedia({ colorScheme: 'light' });
  await restore(page, 'back', homeProjectPath(first));
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(themeButton(page)).toHaveAccessibleName(/^Theme: System\./);
});

test('pause chosen on another page holds on restored pages, and so does resuming', async ({ page }) => {
  await page.goto(homeProjectPath(first));
  await settled(page);
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await settled(page);
  await page.getByRole('link', { name: 'All projects' }).click();
  await page.waitForURL(`**${homeProjectPath(first)}`);
  await settled(page);
  await pauseButton(page).click();
  await expect(html(page)).toHaveClass(/motion-paused/);

  await restore(page, 'back', firstPath);
  await expect(html(page)).toHaveClass(/motion-paused/);
  expect(await page.evaluate(() => window.revealed?.ran), 'no travel while paused').toBe(false);
  await restore(page, 'back', homeProjectPath(first));
  await expect(html(page)).toHaveClass(/motion-paused/);
  await expect(html(page)).toHaveClass(/motion-ok/);
  await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');

  await restore(page, 'forward', firstPath);
  await restore(page, 'forward', homeProjectPath(first));
  await pauseButton(page).click();
  await expect(html(page)).not.toHaveClass(/motion-paused/);
  await restore(page, 'back', firstPath);
  await expect(html(page)).not.toHaveClass(/motion-paused/);
});

test('reduced motion switched on while the page was away stops its motion', async ({ page }) => {
  await page.goto(homeProjectPath(first));
  await settled(page);
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await restore(page, 'back', homeProjectPath(first));
  await expect(html(page)).toHaveClass(/motion-paused/);
  await expect(html(page)).not.toHaveClass(/motion-ok/);
  await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
});

test('a page left during its entrance keeps its motion when restored', async ({ page }) => {
  // The safety timer once took the entrance frozen in the cache for a failed start and switched motion off for good.
  // The entrance is made to last 20 seconds, as if the cache had frozen it: it is certainly still running when we leave.
  await page.addInitScript(() =>
    document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '[data-enter] { animation-duration: 20s !important; }' }))),
  );
  await page.goto(homeProjectPath(first));
  await settled(page);
  expect(await page.evaluate(() => document.documentElement.classList.contains('entered')), 'left before the entrance ended').toBe(false);
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await restore(page, 'back', homeProjectPath(first));
  await page.waitForTimeout(3200);
  await expect(html(page)).not.toHaveClass(/motion-recovered/);
  await expect(html(page)).toHaveClass(/motion-ok/);
});

test('the theme control works on a restored page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(homeProjectPath(first));
  await settled(page);
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await restore(page, 'back', homeProjectPath(first));
  await themeButton(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(themeButton(page)).toHaveAccessibleName(/^Theme: Light\./);
  await expect(html(page)).not.toHaveAttribute('data-theme-changing');
});

test('with storage blocked, a restored page keeps its own theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await blockStorage(page, ['localStorage']);
  await page.goto(homeProjectPath(first));
  await settled(page);
  await themeButton(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await page.locator(openFirst).click();
  await page.waitForURL(`**${firstPath}`);
  await restore(page, 'back', homeProjectPath(first));
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(themeButton(page)).toHaveAccessibleName(/^Theme: Light\./);
});

// Phase 8E: the two design additions, left while they run.
const viewTransitionAnimations = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length);

test('a page left during a theme wave comes back clean, and the next press plays one wave', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  // Seeded once: seedStorage writes again on every load, which would undo the choice on the next page.
  await page.goto(homeProjectPath(first));
  await page.evaluate(() => localStorage.setItem('theme', 'dark'));
  await page.reload();
  await settled(page);
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  // The wave lasts 20 seconds, so it is certainly running when the page is left. Only the wave: Back's own transition is left as it is.
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      return animate.call(this, keyframes, typeof options === 'object' && options.pseudoElement ? { ...options, duration: 20000 } : options);
    };
  });
  await themeButton(page).click();
  await expect.poll(() => viewTransitionAnimations(page)).toBeGreaterThan(0);
  await expect(html(page)).toHaveAttribute('data-tide', 'to-light');
  await page.evaluate((path) => (location.href = path), firstPath);
  await page.waitForURL(`**${firstPath}`);
  await restore(page, 'back', homeProjectPath(first));
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(html(page)).not.toHaveAttribute('data-tide');
  await expect(html(page)).not.toHaveAttribute('data-tide-edge');
  await expect(page.locator('[data-copper-tide]')).toBeHidden();
  // Back plays its own short page transition; once it ends, nothing of the wave is left.
  await expect.poll(() => viewTransitionAnimations(page), { message: 'nothing left of the wave' }).toBe(0);
  await expect(themeButton(page)).toHaveAccessibleName(/^Theme: System\./);

  await page.evaluate(() => {
    window.tides = 0;
    new MutationObserver(() => document.documentElement.dataset.tide && window.tides!++).observe(document.documentElement, { attributeFilter: ['data-tide'] });
  });
  await themeButton(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(themeButton(page)).toHaveAccessibleName(/^Theme: Light\./);
  await themeButton(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => 'tide' in document.documentElement.dataset), { timeout: 30_000 }).toBe(false);
  expect(await page.evaluate(() => window.tides)).toBe(1);
});

test('a page left during the opening comes back without it, and does not play it again', async ({ page }) => {
  await page.addInitScript(() => {
    // The opening lasts 20 seconds, so it is certainly running when the page is left.
    document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '[data-opening] *, [data-opening] *::before, [data-opening] *::after { animation-duration: 20s !important; }' })));
  });
  await page.goto(PREVIEW);
  await expect(html(page)).toHaveAttribute('data-opening', 'on');
  await page.evaluate((path) => (location.href = path), firstPath);
  await page.waitForURL(`**${firstPath}`);
  await restore(page, 'back', PREVIEW);
  await expect(html(page)).not.toHaveAttribute('data-opening');
  await expect(html(page)).not.toHaveAttribute('data-opening-entrance');
  await expect(page.locator('.reveal-cutaway')).toBeHidden();
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForTimeout(3200);
  await expect(html(page)).not.toHaveClass(/motion-recovered/);
  await expect(html(page)).toHaveClass(/motion-ok/);
});
