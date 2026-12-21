import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';
import { REVEAL_KEY } from '../../src/lib/reveal-script';
import { PAUSE_KEY, THEME_KEY } from '../../src/lib/theme-script';
import { blockStorage, failHydration, PREVIEW, seedStorage } from '../helpers';

/*
  The Copper Reveal (docs/portfolio-2/copper-reveal.md): when it plays, that it always ends, and that it never stands
  between the visitor and the page. `started` is recorded in the page, because the reveal lasts 1.2 seconds.
*/
declare global {
  interface Window {
    started?: string;
  }
}
const layer = (page: Page) => page.locator('[data-copper-reveal]');
const started = (page: Page) => page.evaluate(() => window.started ?? null);
const gone = (page: Page) => expect(layer(page)).toBeHidden();
/** Stretches the reveal, so there is time to act during it. */
const slowly = (page: Page) =>
  page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>[data-copper-reveal], [data-copper-reveal] * { animation-duration: 30s !important }</style>'));
  });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver(() => (window.started ??= document.documentElement?.dataset.opening)).observe(document, { subtree: true, childList: true, attributes: true });
  });
});

for (const theme of ['dark', 'light'] as const) {
  test(`plays on a first visit in the saved theme, then leaves the finished page (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme === 'dark' ? 'light' : 'dark' });
    await seedStorage(page, 'localStorage', THEME_KEY, theme);
    await page.goto(PREVIEW);
    expect(await started(page)).toBeTruthy();
    await gone(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('html')).toHaveClass(/entered/);
    await expect(page.locator('html')).not.toHaveAttribute('data-opening');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('plays once per tab: not after a refresh, a case study, or Back', async ({ page }) => {
  await page.goto(PREVIEW);
  expect(await started(page)).toBeTruthy();
  await gone(page);
  await page.reload();
  expect(await started(page), 'refresh').toBeNull();
  await page.goto(caseStudyPath(projects[0].id));
  expect(await started(page), 'case study').toBeNull();
  await page.goto(PREVIEW);
  expect(await started(page), 'home again').toBeNull();
  await page.goto(caseStudyPath(projects[0].id));
  await page.goBack();
  await gone(page);
});

test('a visit that starts on a case study never gets it', async ({ page }) => {
  await page.goto(caseStudyPath(projects[0].id));
  expect(await started(page)).toBeNull();
  await page.goto(PREVIEW);
  expect(await started(page)).toBeNull();
});

test('a link to a section goes straight there', async ({ page }) => {
  await page.goto(`${PREVIEW}#contact`);
  expect(await started(page)).toBeNull();
});

test('reduced motion: skipped', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PREVIEW);
  expect(await started(page)).toBeNull();
  await gone(page);
});

test('Pause motion: skipped', async ({ page }) => {
  await seedStorage(page, 'sessionStorage', PAUSE_KEY, '1');
  await page.goto(PREVIEW);
  expect(await started(page)).toBeNull();
  await gone(page);
});

test('blocked storage: skipped, because it could not be remembered', async ({ page }) => {
  await blockStorage(page, ['sessionStorage']);
  await page.goto(PREVIEW);
  expect(await started(page)).toBeNull();
  await gone(page);
});

for (const [name, act] of Object.entries<(page: Page) => Promise<unknown>>({
  Escape: (page) => page.keyboard.press('Escape'),
  Tab: (page) => page.keyboard.press('Tab'),
  'the wheel': async (page) => {
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, 200);
  },
  'reduced motion switched on': (page) => page.emulateMedia({ reducedMotion: 'reduce' }),
})) {
  test(`${name} ends it at once`, async ({ page }) => {
    await slowly(page);
    await page.goto(PREVIEW);
    await expect(layer(page)).toBeVisible();
    await act(page);
    await expect(layer(page)).toBeHidden({ timeout: 1000 });
  });
}

test('a press goes through to the page underneath', async ({ page }) => {
  await slowly(page);
  await page.goto(PREVIEW);
  await expect(layer(page)).toBeVisible();
  const link = page.getByRole('link', { name: 'Explore My Work' });
  const box = (await link.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await gone(page);
  await expect(page).toHaveURL(/#projects$/);
});

test('leaving during it, then coming back, shows the page', async ({ page }) => {
  await slowly(page);
  await page.goto(PREVIEW);
  await expect(layer(page)).toBeVisible();
  await page.goto(caseStudyPath(projects[0].id));
  await page.goBack();
  await gone(page);
});

test('an animation that never ends is removed anyway', async ({ page }) => {
  await slowly(page);
  await page.goto(PREVIEW);
  await expect(layer(page)).toBeHidden({ timeout: 6000 });
});

test('failed hydration: it still plays and still ends', async ({ page }) => {
  await failHydration(page);
  await page.goto(PREVIEW);
  await gone(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('it is silent for screen readers and holds nothing that takes the focus', async ({ page }) => {
  await page.goto(PREVIEW);
  await expect(layer(page)).toHaveAttribute('aria-hidden', 'true');
  expect(await layer(page).locator('a, button, input, [tabindex]').count()).toBe(0);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), REVEAL_KEY)).toBe('1');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the homepage is simply there', async ({ page }) => {
    await page.goto(PREVIEW);
    await gone(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
