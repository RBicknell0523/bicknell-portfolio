import { expect, test, type Page } from '@playwright/test';
import { hero } from '../../src/content/hero';
import { navigation, sections, site } from '../../src/content/site';
import { beforeCopper, contrast, copperRenderer, copperStats, drawOnPage, failHydration, heroOpacity, inCopper, nextStop, PREVIEW, revealAll, rgb, runAxe, seedStorage, tabStops, THEMES, WIDTHS } from '../helpers';

/* Phase 03A: navigation and hero. Requirement numbers are from docs/portfolio-2/phase-03-requirements.md. */

const PHONE = { width: 390, height: 844 };
// Phase 06: the copper runs behind the text below 1024px, so a tablet is checked too.
const TABLET = { width: 768, height: 1024 };
const DESKTOP = { width: 1440, height: 900 };
const LARGE = { width: 2560, height: 1300 };
const menuButton = (page: Page) => page.locator('summary', { hasText: 'Menu' });
const menuOpen = (page: Page) => page.evaluate(() => document.querySelector('details')!.open);
const ribbonState = (page: Page) => page.locator('[data-ribbons]').getAttribute('data-ribbons');
const frames = async (page: Page) => (await copperStats(page)).frame;
const hasWebGL = (page: Page) => page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));

test.describe('content', () => {
  test('approved wording, one h1, no skipped heading levels (S1, S4)', async ({ page }) => {
    await page.goto(PREVIEW);
    await expect(page).toHaveTitle(site.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Engineering digital experiences with purpose, precision, creativity, and intention.',
    );
    await expect(page.getByText(hero.intro)).toBeVisible();
    await expect(page.getByRole('main').getByText(hero.identity)).toBeVisible();
    const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.slice(1).forEach((l, i) => expect(l - levels[i]).toBeLessThanOrEqual(1));
  });

  test('résumé link works and downloads with a readable file name', async ({ page, request }) => {
    await page.goto(PREVIEW);
    const link = page.getByRole('link', { name: hero.secondary.label });
    await expect(link).toHaveAttribute('download', hero.secondary.fileName);
    const res = await request.get(hero.secondary.href);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('pdf');
  });

  test('no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
});

test.describe('accessibility', () => {
  for (const theme of THEMES) {
    for (const viewport of [PHONE, DESKTOP]) {
      test(`axe: no violations (${theme}, ${viewport.width}px) (B3)`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await seedStorage(page, 'localStorage', 'theme', theme);
        await page.goto(PREVIEW);
        await revealAll(page);
        expect(await runAxe(page)).toEqual([]);
        if (viewport === PHONE) {
          await menuButton(page).click();
          expect(await runAxe(page), 'with the menu open').toEqual([]);
        }
      });

      test(`every keyboard stop shows a real outline (${theme}, ${viewport.width}px) (B4)`, async ({ page, browserName }) => {
        test.slow(); // 40 stops while the ribbons are drawn without a graphics card: 29 to 60 seconds in Chromium.
        await page.setViewportSize(viewport);
        await seedStorage(page, 'localStorage', 'theme', theme);
        await page.goto(PREVIEW);
        const stops = await tabStops(page, 40, browserName);
        expect(stops.length).toBeGreaterThan(viewport === PHONE ? 4 : 9);
        for (const s of stops) {
          expect.soft(s.outlineStyle, s.name).not.toBe('none');
          expect.soft(s.outlineWidth, s.name).toBeGreaterThanOrEqual(2);
          expect.soft(contrast(rgb(s.outlineColor), rgb(s.bg)), `${s.name} outline`).toBeGreaterThanOrEqual(3);
        }
      });
    }
  }

  test('skip link is the first stop and moves focus to the main content (S3)', async ({ page, browserName }) => {
    await page.goto(PREVIEW);
    await nextStop(page, 0, browserName);
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    expect((await skip.boundingBox())!.height).toBeGreaterThan(24); // visible once focused
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('targets are at least 24 by 24px, menu included (B7)', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW);
    await menuButton(page).click();
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[href], button, summary')]
        .filter((el) => !el.classList.contains('sr-only') && el.checkVisibility())
        .filter((el) => el.getBoundingClientRect().width < 24 || el.getBoundingClientRect().height < 24)
        .map((el) => el.textContent),
    );
    expect(small).toEqual([]);
  });

  // 1280x720 at 100%, 150%, 200% and 400% zoom, plus a narrow tall window (B5).
  for (const [width, height] of [[1280, 720], [853, 480], [640, 360], [320, 180], [800, 900]]) {
    test(`focus is never hidden under the header (${width}x${height}) (B5)`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height });
      await page.goto(PREVIEW);
      const header = await page.evaluate(() => {
        const h = document.querySelector('header')!;
        return getComputedStyle(h).position === 'sticky' ? h.getBoundingClientRect().height : 0;
      });
      const inHero = (await tabStops(page, 40, browserName)).filter((s) => /Explore|Download|Pause/.test(s.name));
      expect(inHero).toHaveLength(3);
      for (const s of inHero) expect.soft(s.box.top, s.name).toBeGreaterThanOrEqual(header - 0.5);
    });
  }
});

test.describe('navigation', () => {
  test('desktop links land with their heading visible below the header (S5)', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.getByRole('link')).toHaveText(navigation.map((n) => n.label));
    for (const { label, href } of navigation.filter((n) => n.href.startsWith('#'))) {
      await nav.getByRole('link', { name: label }).click();
      const id = href.slice(1);
      await expect(page.locator(`#${id}-h`)).toBeInViewport();
      const gap = await page.evaluate((h) => document.getElementById(h)!.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom, `${id}-h`);
      expect(gap, label).toBeGreaterThanOrEqual(0);
    }
    expect(sections.map((s) => `#${s.id}`)).toEqual(expect.arrayContaining(['#projects', '#about', '#contact']));
  });

  test('the section being read is marked, and only where there is a link for it', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    const marked = page.locator('header nav').first().locator('[aria-current]');
    await expect(marked).toHaveCount(0);
    for (const { id } of [...sections, ...[...sections].reverse()]) {
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), id);
      const link = navigation.find((n) => n.href === `#${id}`);
      await expect(marked, id).toHaveText(link ? [link.label] : []);
    }
  });

  test('fast theme changes end on the last choice', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    const toggle = page.getByRole('button', { name: /^Theme/ });
    for (const pref of ['Light', 'Dark', 'System', 'Light']) {
      await toggle.click();
      await expect(toggle).toHaveText(pref);
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(errors).toEqual([]);
  });

  test('phone menu: keyboard open, Escape closes and returns focus (H3)', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    expect(await menuOpen(page)).toBe(true);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.getByRole('link')).toHaveText(navigation.map((n) => n.label));
    await nav.getByRole('link', { name: 'About' }).focus();
    await page.keyboard.press('Escape');
    expect(await menuOpen(page)).toBe(false);
    await expect(menuButton(page)).toBeFocused();
  });

  test('phone menu closes after a link, a tap outside, and tabbing past the end (H3)', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: 'Primary' });

    await menuButton(page).click();
    await nav.getByRole('link', { name: 'Contact' }).click();
    expect(await menuOpen(page)).toBe(false);
    await expect(page.locator('#contact-h')).toBeInViewport();

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await menuButton(page).click();
    await page.mouse.click(195, 800);
    expect(await menuOpen(page)).toBe(false);

    await menuButton(page).click();
    // The last control in the menu is Pause motion (Phase 06).
    await nav.getByRole('button', { name: 'Pause motion' }).focus();
    await page.keyboard.press('Tab');
    expect(await menuOpen(page)).toBe(false);
  });

  test('theme switch works from the phone menu without closing it (H4)', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    await menuButton(page).click();
    await page.getByRole('button', { name: 'Theme: System. Switch to Light' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: 'Theme: Light. Switch to Dark' })).toBeVisible();
  });

  test('header surface appears on scroll without changing size (H2)', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW, { waitUntil: 'networkidle' });
    const surface = page.locator('[data-header-surface]');
    const height = () => page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().height);
    const before = await height();
    await expect(surface).toHaveCSS('opacity', '0');
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect(surface).toHaveCSS('opacity', '1');
    expect(await height()).toBe(before);
  });
});

test.describe('layout', () => {
  for (const width of WIDTHS) {
    test(`hero fits with no sideways scroll at ${width}px (B8)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(PREVIEW);
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const right = (el: Element) => el.getBoundingClientRect().right;
        const copy = [...document.querySelectorAll('h1 span, .kw > span, #hero-h ~ p, #hero-h ~ div a')].map(right);
        return {
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
          copyRight: Math.max(...copy),
          hero: document.querySelector('[data-hero]')!.getBoundingClientRect().toJSON(),
          ribbons: document.querySelector('[data-ribbons]')!.getBoundingClientRect().toJSON(),
        };
      });
      expect(r.scroll).toBeLessThanOrEqual(r.client);
      expect(r.copyRight).toBeLessThanOrEqual(width);
      // The ribbons are the hero's environment: full height, behind the text, 75 to 85% of a desktop screen.
      expect(r.ribbons.height).toBe(r.hero.height);
      expect(Math.round(r.ribbons.right)).toBeGreaterThanOrEqual(r.client);
      expect(r.ribbons.left).toBeLessThan(r.copyRight);
      if (width >= 1024) {
        expect(r.ribbons.width / r.client).toBeGreaterThanOrEqual(0.75);
        expect(r.ribbons.width / r.client).toBeLessThanOrEqual(0.85);
      } else expect(r.ribbons.width).toBe(r.client);
    });
  }
});

// Robert's 2560px monitor showed a laptop-sized column with wide empty margins.
test('large screens scale the whole page up, laptops stay as they were', async ({ page }) => {
  const measure = async (viewport: typeof DESKTOP) => {
    await page.setViewportSize(viewport);
    await page.goto(PREVIEW);
    await page.evaluate(() => document.fonts.ready);
    return page.evaluate(() => {
      const size = (s: string) => parseFloat(getComputedStyle(document.querySelector(s)!).fontSize);
      return { root: size('html'), intro: size('[data-clearing]'), h1: size('h1'), h2: size('#projects-h'), share: document.querySelector('h1')!.getBoundingClientRect().width / innerWidth };
    });
  };
  const laptop = await measure(DESKTOP);
  const large = await measure(LARGE);
  expect(laptop.root).toBe(16);
  expect(large.share).toBeGreaterThan(0.7);
  for (const key of ['intro', 'h1', 'h2'] as const) expect(large[key] / laptop[key], key).toBeGreaterThan(1.3);
});

test.describe('first screen', () => {
  for (const viewport of [PHONE, DESKTOP, { width: 1920, height: 950 }, LARGE]) {
    test(`headline, intro and both buttons fit the first screen (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      await page.evaluate(() => document.fonts.ready);
      const buttons = await page.locator('[data-hero] a').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom));
      expect(buttons).toHaveLength(2);
      expect(Math.max(...buttons)).toBeLessThan(viewport.height);
    });
  }

  test('the philosophy band stays obsidian in light mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(PREVIEW);
    const color = (selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).color);
    expect(await color('#philosophy')).toBe('rgb(243, 238, 231)');
    expect(await color('#contact')).toBe('rgb(14, 14, 17)');
  });
});

test.describe('ribbons and motion', () => {
  // Phase 07: the copper draws in a worker where the browser can. Each of these runs on that path and on the page
  // fallback, and reads the real drawing in both (helpers: beforeCopper, inCopper, copperStats).
  for (const where of ['worker', 'page'] as const) {
    test.describe(`drawn ${where === 'worker' ? 'in a worker' : 'on the page'}`, () => {
      test.beforeEach(async ({ page }) => {
        if (where === 'page') await drawOnPage(page);
      });
      const ready = async (page: Page) => {
        await expect.poll(() => ribbonState(page)).toBe('ready');
        const renderer = await copperRenderer(page);
        // A browser without worker graphics draws on the page on its own: that path is checked by the 'page' run.
        test.skip(where === 'worker' && renderer === 'page', 'this browser build draws the copper on the page');
        expect(renderer).toBe(where);
      };

      test('ribbons move, freeze when paused, and resume (B9)', async ({ page }) => {
        await page.goto(PREVIEW);
        test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
        await ready(page);
        const start = await frames(page);
        await expect.poll(() => frames(page)).toBeGreaterThan(start + 2);

        const pause = page.getByRole('button', { name: 'Pause motion' });
        // At once: a press during the page's smooth scroll can start on the button and end beside it.
        await pause.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await pause.click();
        await expect(pause).toHaveAttribute('aria-pressed', 'true');
        await page.waitForTimeout(200); // the worker hears about the pause one message later
        const frozen = await frames(page);
        const word = await page.locator('.kw > [data-active]').textContent();
        await page.waitForTimeout(3200); // longer than one keyword swap
        expect(await frames(page)).toBe(frozen);
        expect(await page.locator('.kw > [data-active]').textContent()).toBe(word);

        await pause.click();
        await expect.poll(() => frames(page)).toBeGreaterThan(frozen);
      });

      test('the copper answers the mouse, and settles again when it leaves', async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'same drawing code in every browser; one is enough');
        await beforeCopper(page, () => {
          const gl = WebGLRenderingContext.prototype;
          const { getUniformLocation, uniform1f, uniform2f } = gl;
          const names = new Map<WebGLUniformLocation, string>();
          const sent: Record<string, number[]> = {};
          (globalThis as unknown as { sent: typeof sent }).sent = sent;
          gl.getUniformLocation = function (program, name) {
            const location = getUniformLocation.call(this, program, name);
            if (location) names.set(location, name);
            return location;
          };
          gl.uniform1f = function (location, x) {
            sent[names.get(location!)!] = [x];
            uniform1f.call(this, location, x);
          };
          gl.uniform2f = function (location, x, y) {
            sent[names.get(location!)!] = [x, y];
            uniform2f.call(this, location, x, y);
          };
        });
        await page.setViewportSize(DESKTOP);
        await page.goto(PREVIEW);
        test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
        await ready(page);
        const sent = (name: string) => inCopper(page, (n) => (globalThis as unknown as { sent: Record<string, number[]> }).sent[n], name);
        expect(await sent('on')).toEqual([0]);
        await page.mouse.move(DESKTOP.width * 0.9, DESKTOP.height * 0.2);
        await expect.poll(async () => (await sent('on'))[0]).toBeGreaterThan(0.9);
        await expect.poll(async () => (await sent('ptr'))[0]).toBeCloseTo((0.9 - 0.18) / 0.82, 1);
        await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
        await expect.poll(async () => (await sent('on'))[0]).toBeLessThan(0.1);
      });

      test('ribbons stop drawing when scrolled out of view', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.goto(PREVIEW);
        test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
        await ready(page);
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(400);
        const away = await frames(page);
        await page.waitForTimeout(600);
        expect(await frames(page)).toBe(away);
      });

      test('reduced motion: one still frame, first word only (B9, M2)', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(PREVIEW);
        if (await hasWebGL(page)) {
          await ready(page);
          await expect.poll(() => frames(page)).toBeGreaterThan(0);
        }
        await page.waitForTimeout(300);
        const still = await frames(page);
        await page.waitForTimeout(3000);
        expect(await frames(page)).toBe(still);
        await expect(page.locator('.kw > [data-active]')).toHaveText('purpose.');
      });

      // Robert saw a solid copper box: some browser and GPU combinations add a canvas's colour even where it is
      // fully transparent. Colour must never exceed opacity, so a clear pixel has nothing to add.
      test('transparent parts of the ribbons carry no colour', async ({ page }) => {
        await beforeCopper(page, () => {
          const original = WebGLRenderingContext.prototype.drawArrays;
          WebGLRenderingContext.prototype.drawArrays = function (...args) {
            original.apply(this, args);
            const px = new Uint8Array(this.drawingBufferWidth * this.drawingBufferHeight * 4);
            this.readPixels(0, 0, this.drawingBufferWidth, this.drawingBufferHeight, this.RGBA, this.UNSIGNED_BYTE, px);
            let excess = 0;
            let strongest = 0;
            for (let i = 0; i < px.length; i += 4) {
              excess = Math.max(excess, Math.max(px[i], px[i + 1], px[i + 2]) - px[i + 3]);
              strongest = Math.max(strongest, px[i + 3]);
            }
            (globalThis as unknown as { ribbonPixels: unknown }).ribbonPixels = { excess, strongest, premultiplied: this.getContextAttributes()?.premultipliedAlpha };
          };
        });
        await page.emulateMedia({ reducedMotion: 'reduce' }); // one frame is enough
        for (const theme of THEMES) {
          await page.emulateMedia({ colorScheme: theme });
          await page.goto(PREVIEW);
          test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
          await ready(page);
          await expect.poll(() => frames(page)).toBeGreaterThan(0);
          const px = await inCopper(page, () => (globalThis as unknown as { ribbonPixels: { excess: number; strongest: number; premultiplied: boolean } }).ribbonPixels);
          expect(px.strongest, `${theme}: ribbons are drawn`).toBeGreaterThan(100);
          expect(px.excess, `${theme}: colour above opacity`).toBeLessThanOrEqual(1);
          expect(px.premultiplied).toBe(true);
        }
      });

      test('static glow returns if the graphics context is lost, and ribbons recover (M2)', async ({ page }) => {
        await page.goto(PREVIEW);
        test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
        await ready(page);
        const call = (method: 'loseContext' | 'restoreContext') =>
          inCopper(
            page,
            (m) => {
              const scope = globalThis as unknown as { lose?: WEBGL_lose_context; copper?: { gl: WebGLRenderingContext } };
              // Kept from before the loss: a lost context no longer hands out extensions.
              const gl = scope.copper?.gl ?? document.querySelector<HTMLCanvasElement>('[data-ribbons] canvas')!.getContext('webgl')!;
              scope.lose ??= gl.getExtension('WEBGL_lose_context')!;
              scope.lose[m]();
            },
            method,
          );
        await call('loseContext');
        await expect.poll(() => ribbonState(page)).toBe('fallback');
        await call('restoreContext');
        await expect.poll(() => ribbonState(page)).toBe('ready');
        expect(await copperRenderer(page)).toBe(where);
      });
    });
  }

  /*
    A clock of our own for the copper, so results don't depend on how busy the test computer is: every drawn frame
    moves it by `gap` ms, or by `pattern(n)` for the n-th frame when a pattern is set. `speed` makes its timers faster.
  */
  const fakeClock = (page: Page) =>
    beforeCopper(page, () => {
      const scope = globalThis as unknown as { gap: number; pattern?: (n: number) => number; speed: number; requestAnimationFrame: typeof requestAnimationFrame; setTimeout: typeof setTimeout };
      scope.gap = 12;
      scope.speed = 1;
      const real = scope.requestAnimationFrame.bind(scope);
      let clock = 0;
      let seen = 0;
      let n = 0;
      scope.requestAnimationFrame = (callback) =>
        real((now) => {
          if (now !== seen) clock = clock ? clock + (scope.pattern ? scope.pattern(n++) : scope.gap) : now;
          seen = now;
          callback(clock);
        });
      const wait = scope.setTimeout.bind(scope);
      scope.setTimeout = ((fn: () => void, ms = 0) => wait(fn, ms / scope.speed)) as typeof setTimeout;
    });
  const set = (page: Page, values: { gap?: number; speed?: number; pattern?: string }) =>
    inCopper(
      page,
      ({ gap, speed, pattern }) => {
        const scope = globalThis as unknown as { gap: number; speed: number; pattern?: (n: number) => number };
        if (gap !== undefined) scope.gap = gap;
        if (speed !== undefined) scope.speed = speed;
        if (pattern !== undefined) scope.pattern = new Function('n', `return ${pattern}`) as (n: number) => number;
      },
      values,
    );
  const startClock = async (page: Page) => {
    await fakeClock(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(PREVIEW);
    test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    await expect.poll(async () => (await copperStats(page)).detail, { timeout: 15_000 }).toBe(2);
  };

  test('the copper draws less detail on a busy computer, and recovers', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'same code in every browser; one is enough');
    test.slow();
    await startClock(page);
    const detail = async () => (await copperStats(page)).detail;
    // Slow but usable (18 frames a second): less detail, never the still frame (Phase 07, below).
    await set(page, { gap: 55 });
    await expect.poll(detail, { timeout: 15_000 }).toBe(0);
    await set(page, { gap: 30 });
    await expect.poll(detail, { timeout: 45_000 }).toBe(1);
    expect((await copperStats(page)).still).toBe(false);
  });

  // Phase 07 (F2): a device that can't keep up even at the lowest detail gets a still frame.
  test.describe('still frame on a device that cannot keep up', () => {
    test.beforeEach(({ browserName }) => {
      test.skip(browserName !== 'chromium', 'same code in every browser; one is enough');
      test.slow();
    });

    test('a long slow spell holds a still frame that follows the theme, then it tries again', async ({ page }) => {
      await startClock(page);
      await set(page, { gap: 100, speed: 4 }); // 10 frames a second; the 30-second retry comes after 7.5
      await expect.poll(async () => (await copperStats(page)).still, { timeout: 30_000 }).toBe(true);
      const still = await copperStats(page);
      expect(still.detail, 'the still picture has full detail').toBe(2);
      await page.waitForTimeout(1500);
      expect((await copperStats(page)).frame, 'nothing moves').toBe(still.frame);
      // The theme still changes it: one new frame, still not moving.
      await page.evaluate(() => (document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
      await expect.poll(async () => (await copperStats(page)).frame).toBe(still.frame + 1);
      await expect(page.locator('[data-ribbons]')).toHaveAttribute('data-ribbons', 'ready');
      // Pausing and playing again doesn't restart it early.
      const pause = page.locator('[data-hero]').getByRole('button', { name: 'Pause motion' });
      await pause.click();
      await pause.click();
      await page.waitForTimeout(800);
      expect((await copperStats(page)).still).toBe(true);
      // The retry moves again, and a quick device climbs back up.
      await set(page, { gap: 12 });
      await expect.poll(async () => (await copperStats(page)).still, { timeout: 15_000 }).toBe(false);
      // Climbing back is slow on purpose after stepping down twice (as in the busy-computer test above).
      await expect.poll(async () => (await copperStats(page)).detail, { timeout: 45_000 }).toBeGreaterThan(0);
    });

    test('startup spikes and a short busy spell never hold it still', async ({ page }) => {
      await startClock(page);
      // A 400 ms hiccup every 20th frame.
      await set(page, { pattern: 'n % 20 === 0 ? 400 : 12' });
      await page.waitForTimeout(6000);
      expect(await copperStats(page)).toMatchObject({ still: false, detail: 2 });
      // Ten frames a second for 60 frames (6 seconds of its own time, part of it spent stepping down), then quick again:
      // slow for most of one window, but not two in a row.
      await set(page, { pattern: '(globalThis.spell = (globalThis.spell ?? 0) + 1) <= 60 ? 100 : 12' });
      await page.waitForTimeout(6000);
      expect((await copperStats(page)).still).toBe(false);
    });
  });

  test('static glow stays when WebGL is missing, in the worker and on the page (M2)', async ({ page }) => {
    await beforeCopper(page, () => {
      for (const Surface of [globalThis.HTMLCanvasElement, globalThis.OffscreenCanvas]) {
        if (!Surface) continue;
        const original = Surface.prototype.getContext as (...a: unknown[]) => unknown;
        Surface.prototype.getContext = function (this: unknown, type: string, ...rest: unknown[]) {
          return /webgl/.test(type) ? null : original.call(this, type, ...rest);
        } as never;
      }
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(PREVIEW);
    await expect.poll(() => copperRenderer(page)).toBe('none');
    await expect.poll(() => ribbonState(page)).toBe('fallback');
    await expect(page.locator('[data-ribbons-glow]')).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-ribbons] canvas')).toHaveCSS('opacity', '0');
    expect(errors).toEqual([]);
  });

  test('static glow stays when the shader fails, in the worker and on the page (M2)', async ({ page }) => {
    await beforeCopper(page, () => {
      const original = WebGLRenderingContext.prototype.shaderSource;
      WebGLRenderingContext.prototype.shaderSource = function (shader, source) {
        return original.call(this, shader, `${source}\n#error forced test failure\n`);
      };
    });
    await page.goto(PREVIEW);
    await expect.poll(() => copperRenderer(page)).toBe('none');
    await expect.poll(() => ribbonState(page)).toBe('fallback');
    await expect(page.locator('[data-ribbons-glow]')).toHaveCSS('opacity', '1');
  });
});

// Phase 07: every way the worker can fail ends with the copper drawn on the page, on a fresh canvas.
test.describe('copper worker fallbacks', () => {
  test.beforeEach(async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'the fallbacks are the same code in every browser; Chromium can break a worker on demand');
    await page.setViewportSize(DESKTOP);
  });
  const drawsOnPage = async (page: Page, timeout = 15_000) => {
    await expect.poll(() => copperRenderer(page), { timeout }).toBe('page');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    const start = await frames(page);
    await expect.poll(() => frames(page)).toBeGreaterThan(start + 2);
    expect(await page.locator('[data-ribbons] canvas').count()).toBe(1);
  };

  test('the browser has no worker canvas', async ({ page }) => {
    await drawOnPage(page);
    await page.goto(PREVIEW);
    await drawsOnPage(page);
  });

  test('the worker has no WebGL', async ({ page }) => {
    await beforeCopper(page, () => {
      if (!globalThis.OffscreenCanvas || globalThis.document) return; // in the worker only
      OffscreenCanvas.prototype.getContext = (() => null) as never;
    });
    await page.goto(PREVIEW);
    await drawsOnPage(page);
  });

  test('the worker script does not load', async ({ page }) => {
    await page.route(/\/turbopack-worker-[^/]*\.js/, (route) => route.abort());
    await page.goto(PREVIEW);
    await drawsOnPage(page);
  });

  test('the worker fails while drawing', async ({ page }) => {
    await beforeCopper(page, () => {
      if (globalThis.document) return;
      setTimeout(() => {
        throw new Error('forced test failure in the copper worker');
      }, 2500);
    });
    await page.goto(PREVIEW);
    await expect.poll(() => copperRenderer(page)).toBe('worker');
    await drawsOnPage(page);
  });

  test('the worker never answers', async ({ page }) => {
    test.slow();
    await beforeCopper(page, () => {
      if (globalThis.document) return;
      (globalThis as unknown as { postMessage: () => void }).postMessage = () => {};
    });
    await page.goto(PREVIEW);
    await drawsOnPage(page, 20_000);
  });

  // Phase 8E: the time limit used to end at the worker's first message, before it had set up graphics.
  test('the worker starts, then stalls before drawing', async ({ page }) => {
    test.slow();
    await beforeCopper(page, () => {
      if (globalThis.document) return;
      const scope = globalThis as unknown as { postMessage: (message: { type: string }) => void };
      const send = scope.postMessage.bind(scope);
      scope.postMessage = (message) => message.type !== 'ready' && send(message);
    });
    await page.goto(PREVIEW);
    await expect.poll(() => copperRenderer(page)).toBe('worker');
    await drawsOnPage(page, 20_000);
  });

  test('a tab opened in the background gives a slow worker its full time once it is shown', async ({ page }) => {
    test.slow();
    await page.addInitScript(() => {
      (globalThis as unknown as { hide: (h: boolean) => void }).hide = (h) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
        document.dispatchEvent(new Event('visibilitychange'));
      };
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    });
    await beforeCopper(page, () => {
      if (globalThis.document) return;
      const scope = globalThis as unknown as { postMessage: (message: { type: string }) => void };
      const send = scope.postMessage.bind(scope);
      scope.postMessage = (message) => message.type !== 'ready' && send(message);
    });
    await page.goto(PREVIEW);
    await expect.poll(() => copperRenderer(page)).toBe('worker');
    await page.waitForTimeout(11_000);
    // Hidden all along: not yet counted as failed.
    expect(await copperRenderer(page)).toBe('worker');
    await page.evaluate(() => (globalThis as unknown as { hide: (h: boolean) => void }).hide(false));
    await page.waitForTimeout(6_000);
    expect(await copperRenderer(page)).toBe('worker');
    await drawsOnPage(page, 12_000);
  });

  test('the graphics context is lost and never comes back', async ({ page }) => {
    await page.goto(PREVIEW);
    test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    expect(await copperRenderer(page)).toBe('worker');
    await inCopper(page, () => (globalThis as unknown as { copper: { gl: WebGLRenderingContext } }).copper.gl.getExtension('WEBGL_lose_context')!.loseContext());
    await expect.poll(() => ribbonState(page)).toBe('fallback');
    await drawsOnPage(page);
  });

  // Phase 07 review: the wait for the graphics ran out while the visitor was in another app, using up a fallback.
  test('a graphics context lost in a hidden tab is waited for until the visitor is back', async ({ page }) => {
    await page.goto(PREVIEW);
    test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    expect(await copperRenderer(page)).toBe('worker');
    const hide = (hidden: boolean) =>
      page.evaluate((h) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
    const call = (method: 'loseContext' | 'restoreContext') =>
      inCopper(
        page,
        (m) => {
          const scope = globalThis as unknown as { lose?: WEBGL_lose_context; copper: { gl: WebGLRenderingContext } };
          scope.lose ??= scope.copper.gl.getExtension('WEBGL_lose_context')!;
          scope.lose[m]();
        },
        method,
      );
    await hide(true);
    await call('loseContext');
    await expect.poll(() => ribbonState(page)).toBe('fallback');
    await page.waitForTimeout(6500); // longer than the 5 seconds a visible page waits
    expect(await copperRenderer(page)).toBe('worker');
    await hide(false);
    await call('restoreContext');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    expect(await copperRenderer(page)).toBe('worker');
  });

  test('back and forward keep the worker drawing', async ({ page }) => {
    await page.goto(PREVIEW);
    test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
    await expect.poll(() => ribbonState(page)).toBe('ready');
    await page.goto(`${PREVIEW}/work/dark-horde`);
    await page.goBack();
    await expect.poll(() => ribbonState(page)).toBe('ready');
    expect(await copperRenderer(page)).toBe('worker');
    const start = await frames(page);
    await expect.poll(() => frames(page)).toBeGreaterThan(start + 2);
    expect(await page.locator('[data-ribbons] canvas').count()).toBe(1);
  });
});

// The ribbons run behind the text and never stop changing, so contrast is measured on the drawn pixels:
// the worst pixel behind each text, at moments spread over several minutes, with the pointer in different places.
test.describe('text stays readable over the ribbons', () => {
  // One after another: test browsers draw the ribbons without a graphics card, and six at once starve each other.
  test.describe.configure({ mode: 'default' });
  for (const theme of THEMES) {
    // Phase 07: small phone, phones on their side and a short laptop too (the Phase 06 review asked for them).
    for (const viewport of [{ width: 320, height: 568 }, PHONE, { width: 667, height: 375 }, { width: 844, height: 390 }, TABLET, { width: 1280, height: 600 }, DESKTOP, LARGE]) {
      test(`worst contrast behind hero text (${theme}, ${viewport.width}x${viewport.height})`, async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'same drawing code in every browser; one is enough');
        test.setTimeout(240_000);
        await beforeCopper(page, () => {
          const gl = WebGLRenderingContext.prototype;
          const { getUniformLocation, uniform1f } = gl;
          let time: WebGLUniformLocation | null = null;
          gl.getUniformLocation = function (program, name) {
            const location = getUniformLocation.call(this, program, name);
            if (name === 't') time = location;
            return location;
          };
          gl.uniform1f = function (location, value) {
            uniform1f.call(this, location, location === time ? ((globalThis as unknown as { at?: number }).at ?? value) : value);
          };
        });
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(PREVIEW);
        test.skip(!(await hasWebGL(page)), 'no WebGL in this browser build');
        await expect.poll(() => ribbonState(page)).toBe('ready');
        await page.waitForTimeout(1800); // entrance and fade-in
        const texts = await page.evaluate(() => {
          const dark = getComputedStyle(document.documentElement);
          const found = [...document.querySelectorAll<HTMLElement>('header a, header button, [data-hero] p, h1 > span:not(:has(.kw)), h1 [data-lead], .kw > [data-active]')]
            .filter((el) => el.offsetWidth > 1 && el.checkVisibility())
            .map((el) => {
              const range = document.createRange();
              range.selectNodeContents(el);
              const text = range.getBoundingClientRect();
              const { y, height } = text;
              const metal = el.classList.contains('text-metal');
              // The copper word changes, so its whole place counts: as wide as the longest word (Phase 08).
              const { x, width } = metal ? el.parentElement!.getBoundingClientRect() : text;
              return {
                name: el.textContent!.trim().slice(0, 24),
                box: { x, y, width, height },
                large: !!el.closest('h1'),
                /*
                  The copper word is a gradient, and its sheen sweeps the whole gradient across it every 7 seconds, so every
                  one of its colours passes over every part of it. Phase 07: each is checked against each pixel behind and the
                  worst counts (before, the ratios of two stops were averaged).
                */
                colors: metal ? ['--cu-1', '--cu-2', '--cu-3', '--cu-4'].map((v) => dark.getPropertyValue(v).trim()) : [getComputedStyle(el).color],
              };
            });
          return found;
        });
        await page.evaluate(() => {
          const style = document.createElement('style');
          style.textContent = 'header *, [data-hero] a, [data-hero] button, h1, h1 *, [data-hero] p { visibility: hidden !important } [data-clearing]::before, [data-hero] h1::before { visibility: visible !important }';
          document.head.append(style);
        });
        expect(texts.length).toBeGreaterThan(4);
        const worst: Record<string, number> = {};
        for (const [i, at] of [6, 14, 23, 35, 50, 68, 90, 115, 150, 190, 240, 300].entries()) {
          await page.mouse.move(viewport.width * [0.1, 0.5, 0.95][i % 3], viewport.height * [0.2, 0.8, 0.5, 0.05][i % 4]);
          await inCopper(page, (t) => ((globalThis as unknown as { at: number }).at = t), at);
          const before = await frames(page);
          await expect.poll(() => frames(page)).toBeGreaterThan(before + 12);
          await page.waitForTimeout(900); // the metal follows the pointer within about a second, at any frame rate
          const png = (await page.screenshot()).toString('base64');
          const ratios = await page.evaluate(
            async ({ png, texts }) => {
              const image = new Image();
              image.src = `data:image/png;base64,${png}`;
              await image.decode();
              const canvas = document.createElement('canvas');
              canvas.width = image.width;
              canvas.height = image.height;
              const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
              ctx.drawImage(image, 0, 0);
              const { width: W, height: H } = canvas;
              const luminance = (c: ArrayLike<number>, o = 0) =>
                [0.2126, 0.7152, 0.0722].reduce((sum, weight, k) => {
                  const v = c[o + k] / 255;
                  return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
                }, 0);
              const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
              const parse = (color: string) => {
                swatch.fillStyle = color;
                swatch.fillRect(0, 0, 1, 1);
                return luminance(swatch.getImageData(0, 0, 1, 1).data);
              };
              const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
              return texts.map(({ box, colors }) => {
                // Phase 07: only what is on the screen. Outside the screenshot there are no pixels (they used to read as black).
                const x0 = Math.max(0, Math.floor(box.x));
                const y0 = Math.max(0, Math.floor(box.y));
                const x1 = Math.min(W, Math.ceil(box.x + box.width));
                const y1 = Math.min(H, Math.ceil(box.y + box.height));
                if (x1 - x0 < 1 || y1 - y0 < 1) return null;
                const { data } = ctx.getImageData(x0, y0, x1 - x0, y1 - y0);
                const inks = colors.map(parse);
                let low = 21;
                for (let o = 0; o < data.length; o += 16) {
                  const behind = luminance(data, o);
                  for (const ink of inks) low = Math.min(low, ratio(ink, behind));
                }
                return low;
              });
            },
            { png, texts },
          );
          ratios.forEach((ratio, k) => {
            if (ratio !== null) worst[texts[k].name] = Math.min(worst[texts[k].name] ?? 21, ratio);
          });
        }
        test.info().annotations.push({ type: 'contrast', description: JSON.stringify(worst) });
        // Text below the first screen at this size isn't measured here; sizes that show it on the first screen do.
        for (const { name, large } of texts) if (name in worst) expect.soft(worst[name], name).toBeGreaterThanOrEqual(large ? 3 : 4.5);
      });
    }
  }
});

test.describe('robustness and speed', () => {
  test.describe('JavaScript off', () => {
    test.use({ javaScriptEnabled: false });
    test('everything is readable, the header is solid, and the menu opens (B1)', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(PREVIEW);
      await expect(page.getByText(hero.intro)).toBeVisible();
      for (const { id } of sections) await expect(page.locator(`#${id}-h`)).toBeVisible();
      await expect(page.locator('[data-header-surface]')).toHaveCSS('opacity', '1');
      await menuButton(page).click();
      await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' })).toBeVisible();
    });
  });

  test('failed hydration: copy visible, header turns solid, menu still opens (B2)', async ({ page }) => {
    await failHydration(page);
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW);
    await expect.poll(() => heroOpacity(page), { timeout: 4500 }).toBe(1);
    await expect(page.locator('[data-header-surface]')).toHaveCSS('opacity', '1');
    await menuButton(page).click();
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' })).toBeVisible();
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`largest paint is hero text and nothing shifts (${viewport.width}px) (M2)`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'LCP and layout-shift entries are Chromium-only');
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW, { waitUntil: 'networkidle' });
      await page.waitForTimeout(3200); // includes one keyword swap
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(300);
      const r = await page.evaluate(
        () =>
          new Promise<{ lcp: string; cls: number }>((resolve) => {
            let lcp = '';
            let cls = 0;
            new PerformanceObserver((l) => l.getEntries().forEach((e) => (lcp = (e as unknown as { element?: Element }).element?.tagName ?? ''))).observe({ type: 'largest-contentful-paint', buffered: true });
            new PerformanceObserver((l) => l.getEntries().forEach((e) => (cls += (e as unknown as { value: number }).value))).observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => resolve({ lcp, cls }), 200);
          }),
      );
      expect(r.lcp).toMatch(/^(H1|P|SPAN)$/);
      expect(r.cls).toBeLessThanOrEqual(0.1);
    });
  }
});
