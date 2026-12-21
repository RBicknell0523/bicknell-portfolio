import { expect, test, type Page } from '@playwright/test';
import { capabilities } from '../../src/content/capabilities';
import { caseStudyPath } from '../../src/content/site';
import { PREVIEW } from '../helpers';

/* The Capabilities scroll story. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const { areas, story } = capabilities;
const parts = (page: Page) => {
  const section = page.locator('#capabilities');
  return {
    section,
    steps: section.getByRole('list', { name: story.stepsTitle }).getByRole('button'),
    thing: section.locator('[data-thing]'),
    text: section.locator('[data-area]'),
  };
};
/** Opens the page as a normal visit. If it takes over 3 seconds to start, it deliberately shows the plain list; a busy test computer can cause that, so try again. */
const open = (page: Page) =>
  expect(async () => {
    await page.goto(PREVIEW);
    await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
    const slow = await page.evaluate(() => document.documentElement.classList.contains('motion-recovered'));
    if (slow) console.log('SLOW START: plain list shown, trying again');
    expect(slow).toBe(false);
  }).toPass();
/** Where the scroll is in the story: 0 to 3 on the steps. */
const place = (page: Page) =>
  page.locator('[data-story]').evaluate((track) => {
    const stage = track.querySelector<HTMLElement>('[data-story-stage]')!;
    return -track.getBoundingClientRect().top / (((track as HTMLElement).offsetHeight - stage.offsetHeight) / 3);
  });
const expectStep = async (page: Page, step: number) => {
  const { steps, text } = parts(page);
  await expect.poll(() => place(page), { message: `at step ${step + 1}` }).toBeCloseTo(step, 1);
  await expect(steps.nth(step)).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#capabilities [aria-current]')).toHaveCount(1);
  for (let i = 0; i < areas.length; i++) await expect.poll(() => text.nth(i).evaluate((el) => +getComputedStyle(el).opacity)).toBeCloseTo(i === step ? 1 : 0, 1);
};
const toStart = async (page: Page) => {
  await page.locator('[data-story]').evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await expectStep(page, 0);
};

test.describe('capabilities', () => {
  test('reached from the header and moved on with its own steps, the story is where it was after a case study', async ({ page }) => {
    // Closeout (refinement-5.md): the whole visit, with the section's real controls rather than a jump to a position.
    await page.setViewportSize(DESKTOP);
    await open(page);
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Capabilities' }).click();
    await expect(page).toHaveURL(/#capabilities$/);
    const { steps } = parts(page);
    await steps.nth(2).click();
    await expectStep(page, 2);
    const at = () => page.evaluate(() => Math.round(scrollY));
    let before = -1;
    await expect.poll(async () => before === (before = await at()), { intervals: [400] }).toBe(true);

    await page.goto(caseStudyPath('era-lms'));
    await page.goBack({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.matches('.entered, .motion-recovered'));
    // The header's landing correction runs for 1.5 seconds after loading.
    await page.waitForTimeout(1700);
    expect(Math.abs((await at()) - before), 'scroll position after Back').toBeLessThan(3);
    await expectStep(page, 2);
    await steps.nth(0).click();
    await expectStep(page, 0);
    await steps.nth(3).click();
    await expectStep(page, 3);
  });

  test('one scroll moves one step, both ways, and the page can be left at either end', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page);
    await toStart(page);
    await page.mouse.move(700, 450);
    for (const [wheel, step] of [[100, 1], [100, 2], [100, 3], [-100, 2], [-100, 1], [-100, 0]]) {
      await page.mouse.wheel(0, wheel);
      await expectStep(page, step);
    }
    await page.mouse.wheel(0, -200);
    await expect.poll(() => place(page)).toBeLessThan(-0.2);
    await parts(page).steps.last().click();
    await expectStep(page, 3);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => place(page)).toBeGreaterThan(3.3);
  });

  for (const viewport of [DESKTOP, PHONE]) {
    test(`the button and the step marks move the story (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      const { section, steps, thing, text } = parts(page);
      await expect(section.getByText(capabilities.intro)).toBeVisible();
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(areas.map((a) => a.name));
      for (const [i, area] of areas.entries()) {
        await expect(text.nth(i)).toContainText(area.description);
        await expect(section.getByRole('list', { name: `${area.name} tools` }).getByRole('listitem')).toHaveText(area.tools);
        await expect(steps.nth(i)).toHaveAccessibleName(area.name);
      }
      await toStart(page);
      for (const step of [1, 2, 3, 0]) {
        await expect(thing).toHaveAccessibleName(/^(Book now|Booked) ?, go to the (next|first) step$/);
        if (step % 2) await thing.click();
        else await thing.press('Enter');
        await expectStep(page, step);
        await expect(section.locator('[aria-live]')).toHaveText(`Step ${step + 1} of 4: ${areas[step].name}`);
        await expect(thing).toContainText(step === 2 ? story.buttonSent : story.button);
      }
      await steps.nth(2).click();
      await expectStep(page, 2);
    });
  }

  test('tabbing to a project link brings up its step', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page);
    await toStart(page);
    for (const step of [2, 0]) {
      const link = parts(page).text.nth(step).getByRole('link').first();
      await expect(link).toHaveAttribute('href', caseStudyPath(areas[step].projects[0]));
      await link.focus();
      await expectStep(page, step);
      await expect(link).toBeFocused();
    }
  });

  // Phase 07: on a phone the browser scrolled only far enough to show the link, leaving the first step faded out.
  test('tabbing to the first project link on a phone shows its step fully', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page);
    const step = parts(page).text.first();
    await step.getByRole('link').first().focus();
    await expect(step).toHaveCSS('opacity', '1');
    await expect(step.getByRole('link').first()).toBeInViewport();
  });

  // Phase 07 review: the press scrolled the page before the button was let go, and the click landed beside the link.
  test('a mouse press opens the first case study while the section is still scrolling in', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.emulateMedia({ reducedMotion: 'reduce' }); // its scroll is instant, so nothing depends on timing
    await open(page);
    await toStart(page);
    const step = await page.locator('[data-story]').evaluate((el) => ((el as HTMLElement).offsetHeight - el.querySelector<HTMLElement>('[data-story-stage]')!.offsetHeight) / 3);
    await page.evaluate((by) => scrollBy({ top: by, behavior: 'instant' }), -0.2 * step);
    await expect.poll(() => place(page)).toBeCloseTo(-0.2, 1);
    const box = (await parts(page).text.first().getByRole('link').first().boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(150);
    expect(await place(page), 'the page stays put').toBeCloseTo(-0.2, 1);
    await page.mouse.up();
    await expect(page).toHaveURL(new RegExp(`${caseStudyPath(areas[0].projects[0])}$`));
  });

  // Phase 07 review: the browser focuses the link again when its window comes back, which pulled the page back here.
  test('coming back to the window leaves the page where it was', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page);
    await toStart(page);
    const link = parts(page).text.first().getByRole('link').first();
    await link.focus();
    await expectStep(page, 0);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    // What the browser sends when the window loses and gets back its focus: the link stays the active element.
    await link.evaluate((el) => {
      el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    });
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test('a press still arrives when its scroll is interrupted', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page);
    await parts(page).steps.last().evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await parts(page).steps.last().click();
    await expectStep(page, 3);
    await parts(page).thing.click();
    // Stops the smooth scroll part-way, as a busy computer does.
    await expect.poll(() => place(page), { intervals: [10] }).toBeLessThan(2.8);
    await page.evaluate(() => window.scrollTo({ top: window.scrollY, behavior: 'instant' }));
    await expectStep(page, 0);
  });

  test('every step fits on the screen and nothing overlaps', async ({ page }) => {
    test.slow(); // Ten window sizes, four steps each.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const viewport of [{ width: 2560, height: 1300 }, { width: 1920, height: 950 }, DESKTOP, { width: 1280, height: 640 }, { width: 1024, height: 768 }, { width: 820, height: 1100 }, PHONE, { width: 360, height: 640 }, { width: 320, height: 568 }]) {
      await page.setViewportSize(viewport);
      await open(page);
      for (let i = 0; i < areas.length; i++) {
        const { steps, section } = parts(page);
        // Retried, because the first click can land before the page is ready.
        await expect(async () => {
          await steps.nth(i).evaluate((el) => (el as HTMLElement).click());
          expect(await place(page)).toBeCloseTo(i, 1);
        }).toPass();
        await expectStep(page, i);
        const problems = await section.evaluate((section, i) => {
          const rect = (el: Element) => el.getBoundingClientRect();
          const header = rect(document.querySelector('header')!).bottom;
          const words = [...section.querySelectorAll('[data-area]')[i].children].map(rect);
          const area = { left: Math.min(...words.map((r) => r.left)), right: Math.max(...words.map((r) => r.right)), top: words[0].top, bottom: words.at(-1)!.bottom };
          const names = ['[data-thing]', ...(i === 2 ? ['[data-database] svg'] : []), ...(i === 3 ? ['[data-site]', '[data-checks]'] : [])];
          const out: string[] = [];
          for (const [name, r] of [['text', area] as const, ...names.map((s) => [s, rect(section.querySelector(s)!)] as const)]) {
            if (r.top < header - 1 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth) out.push(`${name} is off screen (${Math.round(r.top)} to ${Math.round(r.bottom)}, header ${Math.round(header)})`);
            if (name !== 'text' && r.left < area.right && area.left < r.right && r.top < area.bottom && area.top < r.bottom) out.push(`${name} touches the text`);
          }
          if (document.documentElement.scrollWidth > innerWidth) out.push('sideways overflow');
          return out;
        }, i);
        expect.soft(problems, `${viewport.width} x ${viewport.height}, step ${i + 1}`).toEqual([]);
      }
    }
  });

  test('with reduced motion nothing moves by itself', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await toStart(page);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => place(page)).toBeGreaterThan(0.2);
    // Longer than the pause after which the story would carry on.
    await page.waitForTimeout(500);
    const stopped = await place(page);
    expect(stopped).toBeLessThan(0.45);
    // The picture rests on a whole step, never part-way.
    expect(await page.locator('[data-story-stage]').evaluate((el) => ['--s1', '--s2', '--tx'].map((v) => +(el as HTMLElement).style.getPropertyValue(v)))).toEqual([0, 0, 0]);
  });

  test('the copper follows the theme', async ({ page }) => {
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(PREVIEW);
      const image = await page.locator('[data-site-copper]').evaluate((el) => getComputedStyle(el).backgroundImage);
      expect(image).toContain(`ribbon-${colorScheme}-1`);
      expect((await page.request.get(image.match(/url\("(.+?)"\)/)![1])).status()).toBe(200);
    }
  });

  test('without JavaScript, or on a very short screen, the areas are a plain list', async ({ browser }) => {
    for (const options of [{ javaScriptEnabled: false, viewport: DESKTOP }, { javaScriptEnabled: false, viewport: PHONE }, { viewport: { width: 844, height: 390 } }]) {
      const context = await browser.newContext(options);
      const page = await context.newPage();
      await page.goto(PREVIEW);
      const { section, text } = parts(page);
      await expect(section.getByRole('button')).toHaveCount(0);
      const places = new Set<string>();
      for (let i = 0; i < areas.length; i++) {
        await expect(text.nth(i)).toBeVisible();
        expect(await text.nth(i).evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
        const box = (await text.nth(i).boundingBox())!;
        places.add(`${Math.round(box.x)},${Math.round(box.y)}`);
      }
      expect(places.size).toBe(areas.length);
      await context.close();
    }
  });
});
