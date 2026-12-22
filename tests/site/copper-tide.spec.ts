import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';
import { REVEAL_KEY } from '../../src/lib/reveal-script';
import { PAUSE_KEY, THEME_KEY } from '../../src/lib/theme-script';
import { copperStats, copperWorker, PREVIEW, seedStorage } from '../helpers';

/*
  The Copper Tide (docs/portfolio-2/copper-tide.md): the theme change as a wave from the theme button.
  `tides` counts the waves that started, recorded in the page because a wave lasts well under a second.
  Every test starts in dark with the OS in light, so one press (Dark to System) brings in light.
*/
declare global {
  interface Window {
    tides?: number;
  }
}
const toggle = (page: Page) => page.locator('button[aria-label^="Theme:"]:visible').first();
const html = (page: Page) => page.locator('html');
const tides = (page: Page) => page.evaluate(() => window.tides ?? 0);
const settled = (page: Page) => expect.poll(() => page.evaluate(() => 'tide' in document.documentElement.dataset || !!document.querySelector('[data-copper-tide]')?.checkVisibility())).toBe(false);
/** Stretches any wave, so there is time to act during it. */
const slowly = (page: Page) =>
  page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      return animate.call(this, keyframes, typeof options === 'object' && options.pseudoElement ? { ...options, duration: 20000 } : options);
    };
  });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  // Once per test, so a reload or the next page keeps what the test chose.
  await page.addInitScript(
    ([themeKey, revealKey]) => {
      if (sessionStorage.getItem('seeded')) return;
      localStorage.setItem(themeKey, 'dark');
      sessionStorage.setItem(revealKey, '1');
      sessionStorage.setItem('seeded', '1');
    },
    [THEME_KEY, REVEAL_KEY],
  );
  await page.addInitScript(() => {
    let on = false;
    new MutationObserver(() => {
      const now = 'tide' in (document.documentElement?.dataset ?? {});
      if (now && !on) window.tides = (window.tides ?? 0) + 1;
      on = now;
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-tide'] });
  });
});

async function open(page: Page, url = PREVIEW) {
  await page.goto(url);
  await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
}

test('a press plays one wave and leaves the new theme, saved and named', async ({ page }) => {
  await open(page);
  await toggle(page).click();
  await settled(page);
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  // Its animations are cleared too, or they would catch the next transition.
  expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length)).toBe(0);
  await expect(toggle(page)).toHaveAccessibleName('Theme: System. Switch to Light');
  expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('system');
  expect(await page.evaluate(() => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content)).toBe('#f5f2ed');
  expect(await tides(page)).toBe(1);
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
});

test('the wave starts at the button and is shaped, not a fade', async ({ page }) => {
  await slowly(page);
  await open(page);
  const box = (await toggle(page).boundingBox())!;
  await toggle(page).click();
  await expect(html(page)).toHaveAttribute('data-tide', 'to-light');
  // The shape is added once the browser has its picture of the old page, a moment after the press.
  let shape: string | undefined;
  await expect
    .poll(async () => {
      shape = await page.evaluate(() => {
        const wave = document.getAnimations().find((a) => (a.effect as KeyframeEffect).pseudoElement === '::view-transition-new(root)');
        return (wave?.effect as KeyframeEffect | undefined)?.getKeyframes()[0].clipPath as string | undefined;
      });
      return shape;
    })
    .toMatch(/^path\(/);
  const [x, y] = (shape!.match(/M\s*([\d.]+)[\s,]+([\d.]+)/) ?? []).slice(1).map(Number);
  // The first shape is a few pixels round the middle of the button.
  expect(Math.abs(x - (box.x + box.width / 2))).toBeLessThan(12);
  expect(Math.abs(y - (box.y + box.height / 2))).toBeLessThan(12);
});

test('nothing to see change: System that already matches changes no picture', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  // Dark to System, and the OS is dark too.
  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName('Theme: System. Switch to Light');
  expect(await tides(page)).toBe(0);
  await expect(html(page)).toHaveAttribute('data-theme', 'dark');
});

for (const [name, setup] of Object.entries<(page: Page) => Promise<unknown>>({
  'reduced motion': (page) => page.emulateMedia({ reducedMotion: 'reduce' }),
  'Pause motion': (page) => seedStorage(page, 'sessionStorage', PAUSE_KEY, '1'),
})) {
  test(`${name}: the theme changes at once, with no wave`, async ({ page }) => {
    await setup(page);
    await open(page);
    await toggle(page).click();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    expect(await tides(page)).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length)).toBe(0);
  });
}

test('quick presses: the last choice wins, and no wave is left behind', async ({ page }) => {
  await open(page);
  // Dark, System (light), Light, Dark, System (light), Light.
  for (let i = 0; i < 5; i++) await toggle(page).click();
  await settled(page);
  await expect(toggle(page)).toHaveAccessibleName('Theme: Light. Switch to Dark');
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length)).toBe(0);
});

test('Pause motion during a wave ends it at once, in the new theme', async ({ page }) => {
  await slowly(page);
  await open(page);
  await toggle(page).click();
  await expect(html(page)).toHaveAttribute('data-tide', 'to-light');
  await page.locator('button[aria-pressed]:visible').filter({ hasText: /motion/i }).click();
  await settled(page);
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
});

test('opening a project during a wave arrives cleanly in the new theme', async ({ page }) => {
  await slowly(page);
  await open(page);
  await toggle(page).click();
  await page.goto(caseStudyPath(projects[0].id));
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(html(page)).not.toHaveAttribute('data-tide');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('scroll, focus and typed text stay as they were', async ({ page }) => {
  await open(page);
  await page.locator('#contact [name="name"]').fill('Jordan');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await toggle(page).focus();
  // Wait for any smooth scrolling to come to rest first.
  let scroll = -1;
  await expect.poll(async () => scroll === (scroll = await page.evaluate(() => scrollY)), { intervals: [200] }).toBe(true);
  await page.keyboard.press('Enter');
  await settled(page);
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  // Within a few pixels: Firefox moves the page as a transition starts, and the theme change puts it back (lib/theme.ts).
  expect(Math.abs((await page.evaluate(() => scrollY)) - scroll)).toBeLessThanOrEqual(10);
  expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toMatch(/^Theme:/);
  await expect(page.locator('#contact [name="name"]')).toHaveValue('Jordan');
});

test('without view transitions the theme simply changes', async ({ page }) => {
  await page.addInitScript(() => {
    delete (Document.prototype as Partial<Document>).startViewTransition;
  });
  await open(page);
  await toggle(page).click();
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  expect(await tides(page)).toBe(0);
});

test('the copper keeps its one renderer and carries on in the new colors', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the copper worker is checked in Chrome');
  await open(page);
  await page.locator('[data-ribbons="ready"]').waitFor();
  const canvas = await page.locator('[data-ribbons] canvas').elementHandle();
  const before = (await copperStats(page)).frame;
  await toggle(page).click();
  await settled(page);
  await expect.poll(async () => (await copperStats(page)).frame).toBeGreaterThan(before + 5);
  expect(await page.evaluate((c) => c === document.querySelector('[data-ribbons] canvas'), canvas)).toBe(true);
  expect(await copperWorker(page)).not.toBeNull();
  expect(page.workers().length).toBe(1);
});

test('the copper edge is silent for screen readers and takes no presses', async ({ page }) => {
  await open(page);
  const edge = page.locator('[data-copper-tide]');
  await expect(edge).toHaveAttribute('aria-hidden', 'true');
  await expect(edge).toBeHidden();
});

// Review of 4068dd8: a wave whose second animation fails clears the first before the cross-fade takes over.
test('a wave that half fails leaves only the approved cross-fade', async ({ page, browserName }) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      if (typeof options === 'object' && options.pseudoElement === '::view-transition-new(copper-tide)') throw new Error('forced test failure');
      // The fallback fade lasts 2 seconds here, so a busy computer still finds it running.
      const fading = typeof options === 'object' && options.pseudoElement && !Array.isArray(keyframes) && keyframes && 'opacity' in keyframes;
      return animate.call(this, keyframes, fading ? { ...(options as KeyframeAnimationOptions), duration: 2000 } : options);
    };
  });
  await open(page);
  await toggle(page).click();
  // The shaped animations are added as soon as the browser has its pictures.
  await page.waitForFunction(() => document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')));
  await page.waitForTimeout(50);
  const during = await page.evaluate(() => {
    const running = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition') && a.playState === 'running');
    const has = (a: Animation, property: string) => (a.effect as KeyframeEffect).getKeyframes().some((k) => property in k);
    return {
      shaped: running.filter((a) => has(a, 'clipPath')).length,
      fades: running.filter((a) => has(a, 'opacity') && (a.effect as KeyframeEffect).pseudoElement!.includes('(root)')).length,
      edge: getComputedStyle(document.documentElement, '::view-transition-group(copper-tide)').opacity,
    };
  });
  expect(during.shaped, 'no shaped animation left running').toBe(0);
  // Firefox ends a fade added to a running transition at once (traced 2026-12-21); everything is still cleaned up.
  if (browserName !== 'firefox') expect(during.fades, 'the cross-fade plays, old and new').toBe(2);
  expect(during.edge, 'the copper edge picture is not shown full screen').toBe('0');
  await settled(page);
  await expect(html(page)).toHaveAttribute('data-theme', 'light');
  await expect(html(page)).not.toHaveAttribute('data-tide-edge');
  await expect(html(page)).not.toHaveAttribute('data-tide-fade');
  expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length)).toBe(0);
});
