import { expect, test, type Page } from '@playwright/test';
import { featuredProjects, homeProjectPath, projects, type Project } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';
import { PREVIEW, seedStorage } from '../helpers';

/*
  Phase 05: travel between the homepage and the case studies (src/lib/travel-script.ts, src/styles/travel.css).
  `shared` lists the parts that moved from one page to the other. The browser only makes a moving group for a name
  that both pages have, so a missing match shows up here. All three test browsers support these transitions.
*/
type Arrival = { ran: boolean; kind: string | null; shared: string[]; done: boolean };
declare global {
  interface Window {
    arrival?: Arrival;
    held?: Animation[];
  }
}

async function watch(page: Page) {
  await page.addInitScript(() => {
    // Registered before the page's own listener, so it reads the result one step later.
    addEventListener('pagereveal', (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition;
      const arrival: Arrival = { ran: !!transition, kind: null, shared: [], done: !transition };
      window.arrival = arrival;
      transition?.ready.then(
        () => {
          arrival.kind = document.documentElement.dataset.travel ?? null;
          arrival.shared = document.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).pseudoElement?.match(/group\((.+)\)/)?.[1] ?? []);
        },
        () => (arrival.ran = false),
      );
      transition?.finished.finally(() => (arrival.done = true));
    });
  });
}

/** Waits for the page and its transition, then checks that nothing is left behind. */
async function arrive(page: Page, path: string) {
  await page.waitForURL(`**${path}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.arrival?.done);
  // The page's own clean-up runs when the transition ends.
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('[style*="view-transition-name"]').length + Number('travel' in document.documentElement.dataset))).toBe(0);
  return (await page.evaluate(() => window.arrival))!;
}

const open = (project: Project) => `#${project.id} a[href="${caseStudyPath(project.id)}"]`;
const showProject = (page: Page, project: Project) => page.goto(homeProjectPath(project));
const nextOf = (project: Project) => projects[(projects.indexOf(project) + 1) % projects.length];
const isLarge = (project: Project) => featuredProjects.includes(project);

/*
  Holding a travel still (closeout, refinement-5.md): the next page's transition is paused as soon as it starts, so a test
  acts while it is certainly running, instead of racing a 640 ms animation. `holdNext` holds only the next page;
  `holdEvery` holds every page until `letGo`.
*/
async function holding(page: Page) {
  await page.addInitScript(() => {
    addEventListener('pagereveal', (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition;
      const mode = sessionStorage.getItem('hold');
      if (!transition || !mode) return;
      if (mode === 'next') sessionStorage.removeItem('hold');
      transition.ready.then(
        () => {
          window.held = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'));
          window.held.forEach((a) => a.pause());
        },
        () => {},
      );
    });
  });
}
const holdNext = (page: Page) => page.evaluate(() => sessionStorage.setItem('hold', 'next'));
const holdEvery = (page: Page) => page.evaluate(() => sessionStorage.setItem('hold', 'every'));
const letGo = (page: Page) =>
  page.evaluate(() => {
    sessionStorage.removeItem('hold');
    window.held?.forEach((a) => a.finish());
  });
/** Proof that the page is in the middle of its travel: held, unfinished, and with its parts named. Returns the names. */
async function midTravel(page: Page, kind: string) {
  await page.waitForFunction(() => window.held?.length);
  const state = await page.evaluate(() => ({
    done: window.arrival?.done,
    kind: document.documentElement.dataset.travel,
    names: [...document.querySelectorAll<HTMLElement>('[style*="view-transition-name"]')].map((el) => el.style.viewTransitionName),
  }));
  expect(state, 'the travel is running').toMatchObject({ done: false, kind });
  expect(new Set(state.names).size, 'no transition name is used twice').toBe(state.names.length);
  return state.names;
}

test.describe('travel between pages', () => {
  for (const project of projects) {
    const path = caseStudyPath(project.id);

    test(`${project.title}: opens from the homepage and returns to the same place`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await watch(page);
      await showProject(page, project);
      await page.locator(open(project)).focus();
      await page.keyboard.press('Enter');

      const opened = await arrive(page, path);
      expect(opened).toMatchObject({ ran: true, kind: 'open' });
      expect(opened.shared).toEqual(expect.arrayContaining(['site-header', `picture-${project.id}`]));
      // The small projects show their title under the picture, so there it fades instead of moving.
      expect(opened.shared.includes(`title-${project.id}-0-0`)).toBe(isLarge(project));
      await expect(page.getByRole('heading', { level: 1, name: project.title, exact: true })).toBeInViewport();

      await page.getByRole('link', { name: 'All projects' }).click();
      const closed = await arrive(page, homeProjectPath(project));
      expect(closed).toMatchObject({ ran: true, kind: 'close' });
      expect(closed.shared).toContain(`picture-${project.id}`);
      await expect(page.getByRole('heading', { level: 3, name: project.title, exact: true })).toBeInViewport();
      expect(errors).toEqual([]);
    });

    test(`${project.title}: its next-project title becomes the next page's title`, async ({ page }) => {
      const next = nextOf(project);
      await watch(page);
      await page.goto(path);
      await page.getByRole('link', { name: `Next project ${next.title}` }).click();
      const arrival = await arrive(page, caseStudyPath(next.id));
      expect(arrival).toMatchObject({ ran: true, kind: 'next' });
      expect(arrival.shared).toContain(`title-${next.id}-0-0`);
      expect(arrival.shared).not.toContain(`picture-${next.id}`);
      await expect(page.getByRole('heading', { level: 1, name: next.title, exact: true })).toBeInViewport();
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });
  }

  for (const way of ['open', 'close'] as const) {
    test(`everything is already on screen when the travel ends (${way})`, async ({ page, browserName }) => {
      test.skip(browserName === 'firefox', 'Firefox takes empty screenshots while a transition is held still');
      const project = projects[2];
      const path = caseStudyPath(project.id);
      await page.addInitScript(() => {
        addEventListener('pagereveal', (event) => {
          const transition = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition;
          transition?.ready.then(() => {
            window.held = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'));
            window.held.forEach((a) => a.pause());
          });
        });
      });
      const at = (time: number) =>
        page.evaluate(async (t) => {
          window.held!.forEach((a) => (a.currentTime = t));
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }, time);
      const shoot = async () => (await page.screenshot({ animations: 'allow' })).toString('base64');

      await page.goto(way === 'open' ? homeProjectPath(project) : path);
      await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
      await page.locator(way === 'open' ? open(project) : `main a[href="${homeProjectPath(project)}"]`).focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(`**${way === 'open' ? path : homeProjectPath(project)}`, { waitUntil: 'commit' });
      await page.waitForFunction(() => window.held);
      // Draw the first frame too: WebKit once left out parts that began transparent, then popped them in at the end.
      await at(0);
      await shoot();
      await at(639);
      const last = await shoot();
      await page.evaluate(() => window.held!.forEach((a) => a.finish()));
      await expect.poll(() => page.evaluate(() => 'travel' in document.documentElement.dataset)).toBe(false);
      const after = await shoot();

      const changed = await page.evaluate(
        async ([a, b]) => {
          const read = async (png: string) => {
            const image = new Image();
            image.src = `data:image/png;base64,${png}`;
            await image.decode();
            const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
            const context = canvas.getContext('2d')!;
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, image.width, image.height).data;
          };
          const [x, y] = [await read(a), await read(b)];
          let count = 0;
          for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) > 60) count++;
          return count / (x.length / 4);
        },
        [last, after],
      );
      expect(changed, 'share of the screen that still changes after the travel').toBeLessThan(0.01);
    });
  }

  const [first] = projects;
  const firstPath = caseStudyPath(first.id);

  test('Back and Forward travel too, and return to the same scroll position', async ({ page }) => {
    await watch(page);
    await showProject(page, first);
    const before = await page.evaluate(() => scrollY);
    await page.locator(open(first)).click();
    await arrive(page, firstPath);
    await page.goBack();
    expect(await arrive(page, homeProjectPath(first))).toMatchObject({ ran: true, kind: 'close' });
    expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(150);
    await page.goForward();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: true, kind: 'open' });
  });

  test('a direct visit and a reload have their own entrance and no travel', async ({ page }) => {
    await watch(page);
    await page.goto(firstPath);
    expect(await arrive(page, firstPath)).toMatchObject({ ran: false, kind: null });
    await page.reload();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: false, kind: null });
    await expect(page.locator('html')).not.toHaveAttribute('data-arrived');
    await expect(page.locator('[data-case-main]')).toBeVisible();
  });

  test('the homepage does not repeat its entrance after a case study', async ({ page }) => {
    await page.goto(firstPath);
    await page.getByRole('banner').getByRole('link', { name: 'Robert Bicknell' }).click();
    await page.waitForURL(`**${PREVIEW}#top`, { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-arrived', '');
    expect(await page.locator('[data-enter]').evaluateAll((els) => els.flatMap((el) => el.getAnimations()).filter((a) => (a as CSSAnimation).animationName?.startsWith('enter')).length)).toBe(0);
  });

  test('paused motion: pages change without travel, and motion stays paused', async ({ page }) => {
    await seedStorage(page, 'sessionStorage', 'motion-paused', '1');
    await watch(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    expect((await arrive(page, firstPath)).ran).toBe(false);
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
    await page.getByRole('link', { name: 'All projects' }).click();
    expect((await arrive(page, homeProjectPath(first))).ran).toBe(false);
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
  });

  test('reduced motion: pages change without travel', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watch(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    expect((await arrive(page, firstPath)).ran).toBe(false);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  });

  test('a browser without page transitions simply loads the page', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      for (const name of ['onpagereveal', 'onpageswap']) {
        delete (window as unknown as Record<string, unknown>)[name];
        delete (Window.prototype as unknown as Record<string, unknown>)[name];
      }
    });
    // Same length: the page also carries this text as data with its length in front.
    await page.route(/^[^?#]*:\d+(\/|\/work\/[^/?#]+)(#.*)?$/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replaceAll('@view-transition', '@vvvv-transition') });
    });
    await showProject(page, first);
    expect(await page.evaluate(() => 'onpagereveal' in window)).toBe(false);
    // Pressed without pointing at it first: a page fetched ahead would not go through the route above.
    await page.locator(open(first)).evaluate((link: HTMLAnchorElement) => link.click());
    await page.waitForURL(`**${firstPath}`);
    await expect(page.getByRole('heading', { level: 1, name: first.title, exact: true })).toBeInViewport();
    await page.getByRole('link', { name: 'All projects' }).click();
    await page.waitForURL(`**${homeProjectPath(first)}`);
    await expect(page.locator('html')).not.toHaveAttribute('data-arrived');
    expect(errors).toEqual([]);
  });

  test('a picture that is still downloading never holds the page back', async ({ page }) => {
    await watch(page);
    await showProject(page, first);
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const file = first.image.src.split('/').pop()!.replace('.', '\\.');
    await page.route(new RegExp(`image\\?url=.*${file}`), async (route) => {
      await held;
      await route.continue().catch(() => {});
    });
    await page.locator(open(first)).click();
    // The transition ends by itself while the picture is still held.
    expect((await arrive(page, firstPath)).ran).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    release();
    await expect.poll(() => page.locator('[data-case-main] img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });

  test('leaving again during the travel works, and nothing is left behind', async ({ page }) => {
    await watch(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    await page.waitForURL(`**${firstPath}`, { waitUntil: 'commit' });
    const next = nextOf(first);
    await page.locator(`a[href="${caseStudyPath(next.id)}"]`).first().evaluate((link: HTMLAnchorElement) => link.click());
    await arrive(page, caseStudyPath(next.id));
    await expect(page.getByRole('heading', { level: 1, name: next.title, exact: true })).toBeInViewport();
    await page.goBack();
    await arrive(page, firstPath);
    await expect(page.getByRole('heading', { level: 1, name: first.title, exact: true })).toBeInViewport();
  });

  const next = nextOf(first);
  const nextPath = caseStudyPath(next.id);
  const heading = (page: Page, project: Project) => page.getByRole('heading', { level: 1, name: project.title, exact: true });
  /** Fails the test on any script error in the page. */
  const noErrors = (page: Page) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    return () => expect(errors, 'script errors').toEqual([]);
  };

  test('Back during the opening travel: the homepage returns at the project, with nothing left behind', async ({ page }) => {
    const clean = noErrors(page);
    await watch(page);
    await holding(page);
    await showProject(page, first);
    const before = await page.evaluate(() => scrollY);
    await holdNext(page);
    await page.locator(open(first)).click();
    await page.waitForURL(`**${firstPath}`, { waitUntil: 'commit' });
    await midTravel(page, 'open');
    await page.goBack();
    await arrive(page, homeProjectPath(first));
    await expect(heading(page, first).or(page.locator(`[data-travel-title="${first.id}"]`)).first()).toBeInViewport();
    expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(150);
    clean();
  });

  test('Back during the return travel: the case study returns and still works', async ({ page }) => {
    const clean = noErrors(page);
    await watch(page);
    await holding(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    await arrive(page, firstPath);
    await holdNext(page);
    await page.getByRole('link', { name: 'All projects' }).click();
    await page.waitForURL(`**${homeProjectPath(first)}`, { waitUntil: 'commit' });
    await midTravel(page, 'close');
    await page.goBack();
    await arrive(page, firstPath);
    await expect(heading(page, first)).toBeInViewport();
    await page.getByRole('button', { name: /^Theme:/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'light');
    await page.locator(`main a[href="${nextPath}"]`).first().click();
    await arrive(page, nextPath);
    await expect(heading(page, next)).toBeInViewport();
    clean();
  });

  test('Forward during a Back travel lands on the right case study', async ({ page }) => {
    const clean = noErrors(page);
    await watch(page);
    await holding(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    await arrive(page, firstPath);
    await page.locator(`main a[href="${nextPath}"]`).first().click();
    await arrive(page, nextPath);
    const theme = await page.locator('html').getAttribute('data-theme');
    await holdNext(page);
    await page.goBack({ waitUntil: 'commit' });
    await page.waitForURL(`**${firstPath}`, { waitUntil: 'commit' });
    await midTravel(page, 'next');
    await page.goForward();
    await arrive(page, nextPath);
    await expect(heading(page, next)).toBeInViewport();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
    await expect(page.locator('html')).not.toHaveClass(/motion-paused/);
    clean();
  });

  test('rapid Back and Forward, each during a travel: right page, links work, nothing stuck', async ({ page }) => {
    test.slow();
    const clean = noErrors(page);
    await watch(page);
    await holding(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    await arrive(page, firstPath);
    await page.locator(`main a[href="${nextPath}"]`).first().click();
    await arrive(page, nextPath);
    const theme = await page.locator('html').getAttribute('data-theme');
    // History: homepage, first, next. Every step below leaves a page whose travel is still running.
    await holdEvery(page);
    const steps = [
      ['back', firstPath, 'next'],
      ['back', homeProjectPath(first), 'close'],
      ['forward', firstPath, 'open'],
      ['back', homeProjectPath(first), 'close'],
      ['forward', firstPath, 'open'],
      ['forward', nextPath, 'next'],
    ] as const;
    for (const [way, path, kind] of steps) {
      await (way === 'back' ? page.goBack({ waitUntil: 'commit' }) : page.goForward({ waitUntil: 'commit' }));
      await page.waitForURL(`**${path}`, { waitUntil: 'commit' });
      await midTravel(page, kind);
    }
    await letGo(page);
    await arrive(page, nextPath);
    await expect(heading(page, next)).toBeInViewport();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
    await expect(page.locator('html')).not.toHaveClass(/motion-paused/);
    await page.getByRole('link', { name: 'All projects' }).click();
    await arrive(page, homeProjectPath(next));
    await expect(page.locator(`[data-travel-title="${next.id}"]`).first()).toBeInViewport();
    clean();
  });

  for (const [from, to, seeded] of [
    ['dark', 'light', null],
    ['light', 'dark', 'light'],
  ] as const) {
    test(`a theme change during the travel wins, and holds through Back and Forward (${from} to ${to})`, async ({ page }) => {
      const clean = noErrors(page);
      await page.emulateMedia({ colorScheme: 'dark' });
      // Once only: seeding on every load would undo the choice made below when Back loads the homepage again.
      if (seeded) await page.addInitScript((theme) => sessionStorage.getItem('seeded') || (localStorage.setItem('theme', theme), sessionStorage.setItem('seeded', '1')), seeded);
      await watch(page);
      await holding(page);
      await showProject(page, first);
      await expect(page.locator('html')).toHaveAttribute('data-theme', from);
      await holdNext(page);
      await page.locator(open(first)).click();
      await page.waitForURL(`**${firstPath}`, { waitUntil: 'commit' });
      await midTravel(page, 'open');
      // The page is covered by the travel, so the control is reached by keyboard, as any visitor can.
      await page.getByRole('button', { name: /^Theme:/ }).focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme', to);
      // Firefox and WebKit end the travel for the theme's own fade; Chromium lets it finish. Either way it must end clean.
      await letGo(page);
      await arrive(page, firstPath);
      await expect(page.locator('html')).not.toHaveAttribute('data-theme-changing');
      await expect(heading(page, first)).toBeInViewport();
      await page.goBack();
      await arrive(page, homeProjectPath(first));
      await expect(page.locator('html')).toHaveAttribute('data-theme', to);
      await page.goForward();
      await arrive(page, firstPath);
      await expect(page.locator('html')).toHaveAttribute('data-theme', to);
      await expect(page.getByRole('button', { name: /^Theme:/ })).toHaveAccessibleName(new RegExp(`^Theme: ${to === 'light' ? 'Light' : 'Dark'}\\.`));
      clean();
    });
  }

  test('several theme changes during the travel: the last one, System, is the one kept', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await watch(page);
    await holding(page);
    await showProject(page, first);
    await holdNext(page);
    await page.locator(open(first)).click();
    await page.waitForURL(`**${firstPath}`, { waitUntil: 'commit' });
    await midTravel(page, 'open');
    await page.getByRole('button', { name: /^Theme:/ }).focus();
    // System, Light, Dark, then System again.
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
    await letGo(page);
    await arrive(page, firstPath);
    await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'system');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme-changing');
    await expect(page.getByRole('button', { name: /^Theme:/ })).toHaveAccessibleName(/^Theme: System\./);
    await page.getByRole('link', { name: 'All projects' }).click();
    await arrive(page, homeProjectPath(first));
    await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'system');
  });

  test('a theme change with motion paused holds through Back and Forward', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await seedStorage(page, 'sessionStorage', 'motion-paused', '1');
    await watch(page);
    await showProject(page, first);
    await page.locator(open(first)).click();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: false });
    await page.getByRole('button', { name: /^Theme:/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.goBack();
    expect(await arrive(page, homeProjectPath(first))).toMatchObject({ ran: false });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
    await page.goForward();
    await arrive(page, firstPath);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveClass(/motion-paused/);
  });

  test('pause, then Back and Forward, then resume: each page follows the latest choice', async ({ page }) => {
    await watch(page);
    await showProject(page, first);
    await page.getByRole('button', { name: /pause motion/i }).click();
    await page.locator(open(first)).click();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: false });
    await page.goBack();
    expect(await arrive(page, homeProjectPath(first))).toMatchObject({ ran: false });
    await expect(page.locator('button[aria-pressed]:visible').filter({ hasText: /motion/i })).toHaveAttribute('aria-pressed', 'true');
    await page.goForward();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: false });
    await page.goBack();
    await arrive(page, homeProjectPath(first));
    await page.locator('button[aria-pressed]:visible').filter({ hasText: /motion/i }).click();
    await expect(page.locator('html')).not.toHaveClass(/motion-paused/);
    await page.goForward();
    expect(await arrive(page, firstPath)).toMatchObject({ ran: true, kind: 'open' });
    await expect(page.locator('html')).not.toHaveClass(/motion-paused/);
  });

  test('a case study opens in a new tab and the homepage stays as it is', async ({ page, context }) => {
    await showProject(page, first);
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator(open(first)).click({ modifiers: ['ControlOrMeta'] })]);
    await tab.waitForURL(`**${firstPath}`);
    await expect(tab.getByRole('heading', { level: 1, name: first.title, exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(PREVIEW);
    await expect(page.locator('[style*="view-transition-name"]')).toHaveCount(0);
  });

  test('the capability story is where it was after a case study', async ({ page }) => {
    // With the section in the address: the header's landing correction once pulled Back to the section's start.
    await page.goto(`${PREVIEW}#capabilities`);
    await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
    const place = () => page.evaluate(() => Math.round(scrollY));
    await page.locator('#capabilities').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + el.scrollHeight * 0.6, behavior: 'instant' }));
    let before = -1;
    await expect.poll(async () => before === (before = await place()), { intervals: [400] }).toBe(true);
    await page.goto(firstPath);
    await page.goBack({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
    // The correction runs for 1.5 seconds after loading.
    await page.waitForTimeout(1700);
    expect(Math.abs((await place()) - before)).toBeLessThan(3);
  });
});

test.describe('theme change', () => {
  for (const paused of [false, true]) {
    test(`links and buttons change with the page${paused ? ', motion paused' : ''}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      if (paused) await seedStorage(page, 'sessionStorage', 'motion-paused', '1');
      await page.goto(caseStudyPath(projects[0].id));
      const late = await page.evaluate(async () => {
        const parts = [...document.querySelectorAll<HTMLElement>('header nav a, header button, main a')].filter((el) => el.checkVisibility());
        const colors = () => parts.map((el) => getComputedStyle(el).color).join();
        const root = document.documentElement;
        [...document.querySelectorAll<HTMLButtonElement>('header button')].find((b) => b.ariaLabel?.startsWith('Theme'))!.click();
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        while (root.dataset.theme !== 'light') await frame();
        const atOnce = colors();
        await new Promise((resolve) => setTimeout(resolve, 900));
        return atOnce !== colors();
      });
      expect(late).toBe(false);
      await expect(page.locator('html')).not.toHaveAttribute('data-theme-changing');
    });
  }
});
