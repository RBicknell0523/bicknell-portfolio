import { expect, test, type Page } from '@playwright/test';
import { capabilities } from '../../src/content/capabilities';
import { projects } from '../../src/content/projects';
import { PREVIEW } from '../helpers';

/* Capabilities. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const { areas } = capabilities;
const parts = (page: Page) => {
  const section = page.locator('#capabilities');
  return { section, steps: section.getByRole('list', { name: capabilities.flowTitle }).getByRole('button'), demo: section.locator('[data-demo]') };
};

test.describe('capabilities', () => {
  for (const viewport of [DESKTOP, PHONE]) {
    test(`pressing the button follows it through every area (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      const { section, steps, demo } = parts(page);
      await expect(section.getByText(capabilities.intro)).toBeVisible();
      await expect(section.getByText(capabilities.hint)).toBeVisible();
      await expect(section.getByText(capabilities.note)).toBeVisible();
      await expect(steps).toHaveText(areas.map((a) => a.name));
      for (const [i, area] of areas.entries()) {
        await expect(steps.nth(i)).toHaveAttribute('aria-current', 'step');
        await expect(section.locator('[aria-current]')).toHaveCount(1);
        await expect(section.locator('[aria-live]')).toHaveText(`Step ${i + 1} of ${areas.length}: ${area.name}`);
        // Only this area's approved wording shows.
        await expect(section.getByRole('heading', { level: 3 })).toHaveText([area.name]);
        await expect(section.getByText(area.description)).toBeVisible();
        await expect(section.getByRole('list', { name: / tools$/ })).toHaveCount(1);
        await expect(section.getByRole('list', { name: `${area.name} tools` }).getByRole('listitem')).toHaveText(area.tools);
        const examples = section.getByRole('list', { name: `${area.name} examples` }).getByRole('listitem');
        await expect(examples).toHaveCount(area.examples.length);
        for (const [n, { project, detail }] of area.examples.entries()) {
          await expect(examples.nth(n).getByRole('link', { name: projects.find((p) => p.id === project)!.title })).toHaveAttribute('href', `#${project}`);
          await expect(page.locator(`article#${project}`)).toHaveCount(1);
          await expect(examples.nth(n)).toContainText(detail);
        }
        await expect(demo.getByRole('button')).toContainText(area.button.label);
        await expect(demo.locator('dt')).toHaveText(area.button.facts.map(([label]) => label));
        await expect(demo.locator('dd')).toHaveText(area.button.facts.map(([, value]) => value));
        if (i % 2) await demo.getByRole('button').press('Enter');
        else await demo.getByRole('button').click();
      }
      // After the last step it starts again.
      await expect(steps.first()).toHaveAttribute('aria-current', 'step');
      // Any step can be picked directly.
      await steps.nth(2).click();
      await expect(section.getByRole('heading', { level: 3 })).toHaveText([areas[2].name]);
    });
  }

  test('fits on one screen, stays the same height, and no words touch', async ({ page }) => {
    for (const viewport of [{ width: 2560, height: 1300 }, { width: 1920, height: 950 }, DESKTOP, { width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 820, height: 1100 }, PHONE, { width: 320, height: 800 }]) {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const heights = new Set<number>();
      for (let i = 0; i < areas.length; i++) {
        await parts(page).steps.nth(i).click();
        const { used, height, touching } = await parts(page).section.evaluate((section) => {
          const wide = innerWidth >= 1024;
          const rect = (el: Element) => el.getBoundingClientRect();
          const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          const bottom = rect(section.querySelector('[data-stage]')!).bottom;
          // Desktop: heading to details. Smaller screens: the line to the end of the details.
          const used = header + bottom - rect(section.querySelector(wide ? '.rule-metal' : '[data-track]')!).top;
          const blocks = [...section.querySelectorAll('[data-track] span, [data-demo], [data-panel][data-on]')].filter((el) => rect(el).width > 1);
          const touching = blocks.flatMap((a, n) =>
            blocks.slice(n + 1).flatMap((b) => {
              const [p, q] = [rect(a), rect(b)];
              return p.left < q.right && q.left < p.right && p.top < q.bottom - 1 && q.top < p.bottom - 1 ? [`${a.textContent!.slice(0, 24)} / ${b.textContent!.slice(0, 24)}`] : [];
            }),
          );
          return { used, height: Math.round(rect(section).height), touching };
        });
        const where = `${viewport.width} x ${viewport.height}, step ${i + 1}`;
        heights.add(height);
        expect(touching, where).toEqual([]);
        if (viewport.width !== 320) expect(used, where).toBeLessThanOrEqual(viewport.height);
      }
      expect(heights.size, `${viewport.width}px: height changes between steps`).toBe(1);
    }
  });

  test('the copper follows the theme', async ({ page }) => {
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(PREVIEW);
      const image = await page.locator('[data-flow-copper]').evaluate((el) => getComputedStyle(el).backgroundImage);
      expect(image).toContain(`ribbon-${colorScheme}-1`);
      expect((await page.request.get(image.match(/url\("(.+?)"\)/)![1])).status()).toBe(200);
    }
  });

  test('without JavaScript every area shows its details, and nothing looks pressable', async ({ browser }) => {
    for (const viewport of [DESKTOP, PHONE]) {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport });
      const page = await context.newPage();
      await page.goto(PREVIEW);
      const { section } = parts(page);
      for (const area of areas) await expect(section.getByText(area.description)).toBeVisible();
      await expect(section.getByRole('button')).toHaveCount(0);
      await context.close();
    }
  });
});
