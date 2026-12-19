import { expect, test, type Page } from '@playwright/test';
import { capabilities, diagramLabels } from '../../src/content/capabilities';
import { projects } from '../../src/content/projects';
import { PREVIEW } from '../helpers';

/* Capabilities. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const { areas } = capabilities;
const highlighted = (page: Page) =>
  page.locator('#capabilities [data-node][data-on]').evaluateAll((els) => els.map((el) => el.getAttribute('data-node')).sort());

test.describe('capabilities', () => {
  for (const viewport of [DESKTOP, PHONE]) {
    test(`each area lights its parts and shows its approved wording (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      const section = page.locator('#capabilities');
      await expect(section.getByText(capabilities.intro)).toBeVisible();
      await expect(section.getByText(capabilities.hint)).toBeVisible();
      const buttons = section.getByRole('list', { name: 'Areas' }).getByRole('button');
      await expect(buttons).toHaveText(areas.map((a) => a.name));
      await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');
      for (const [i, area] of areas.entries()) {
        if (i % 2) {
          await buttons.nth(i).focus();
          await page.keyboard.press('Enter');
        } else await buttons.nth(i).click();
        await expect(section.getByRole('button', { pressed: true })).toHaveText([area.name]);
        expect(await highlighted(page)).toEqual([...area.covers].sort());
        await expect(section.locator('[aria-live]')).toHaveText(`${area.name}: ${area.covers.map((id) => diagramLabels[id].name).join(' and ')}`);
        await expect(section.getByRole('heading', { level: 3 })).toHaveText([area.name]);
        await expect(section.getByText(area.description)).toBeVisible();
        await expect(section.getByRole('list', { name: `${area.name} tools` }).getByRole('listitem')).toHaveText(area.tools);
        const examples = section.getByRole('list', { name: `${area.name} examples` }).getByRole('listitem');
        await expect(examples).toHaveCount(area.examples.length);
        for (const [n, { project, detail }] of area.examples.entries()) {
          await expect(examples.nth(n).getByRole('link', { name: projects.find((p) => p.id === project)!.title })).toHaveAttribute('href', `#${project}`);
          await expect(page.locator(`article#${project}`)).toHaveCount(1);
          await expect(examples.nth(n)).toContainText(detail);
        }
      }
      // Only the selected area's details show.
      await expect(section.getByText(areas[0].description)).toBeHidden();
    });
  }

  test('desktop shows the tools of all four areas, and a click on them selects the area', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW);
    const section = page.locator('#capabilities');
    for (const area of areas) await expect(section.getByRole('list', { name: `${area.name} tools` })).toBeVisible();
    const last = section.getByRole('list', { name: `${areas[3].name} tools` });
    await last.scrollIntoViewIfNeeded();
    const box = (await last.boundingBox())!;
    await page.mouse.click(box.x + 10, box.y + box.height / 2);
    await expect(section.getByRole('button', { pressed: true })).toHaveText(areas[3].name);
  });

  test('fits on one screen, and no words touch each other', async ({ page }) => {
    for (const viewport of [{ width: 2560, height: 1300 }, { width: 1920, height: 950 }, DESKTOP, { width: 1280, height: 720 }, { width: 1024, height: 768 }, PHONE, { width: 320, height: 800 }]) {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const size = `${viewport.width} x ${viewport.height}`;
      for (let i = 0; i < areas.length; i++) {
        await page.locator('#capabilities [data-area] button').nth(i).click();
        const { used, touching } = await page.locator('#capabilities').evaluate((section) => {
          const wide = innerWidth >= 1024;
          const rect = (el: Element) => el.getBoundingClientRect();
          const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          // Desktop: heading to areas. Phones: the area buttons to the end of the details.
          const areasList = section.querySelector('[data-area]')!.parentElement!;
          const panels = section.querySelector('[data-panels]')!;
          const used = wide ? header + rect(areasList).bottom - rect(section.querySelector('.rule-metal')!).top : rect(panels).bottom - rect(areasList).top;
          const words = [...section.querySelectorAll('[data-node] b, [data-node] span, [data-wire], [data-panel][data-on]')].filter((el) => el.getClientRects().length);
          const touching = words.flatMap((a, n) =>
            words.slice(n + 1).flatMap((b) => {
              const [p, q] = [rect(a), rect(b)];
              const hit = p.left < q.right && q.left < p.right && p.top < q.bottom - 1 && q.top < p.bottom - 1;
              return hit ? [`${a.textContent!.slice(0, 20)} / ${b.textContent!.slice(0, 20)}`] : [];
            }),
          );
          for (const el of words) if (rect(el).left < 0 || rect(el).right > innerWidth) touching.push(`${el.textContent!.slice(0, 20)} / edge`);
          return { used, touching };
        });
        expect(touching, `${size}, area ${i + 1}`).toEqual([]);
        if (viewport.width !== 320) expect(used, `${size}, area ${i + 1}`).toBeLessThanOrEqual(viewport.height);
      }
    }
  });

  test('the diagram has a text description, and its copper follows the theme', async ({ page }) => {
    for (const [colorScheme, width] of [['dark', 1440], ['light', 1440], ['dark', 390], ['light', 390]] as const) {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(PREVIEW);
      await expect(page.getByRole('img', { name: capabilities.diagramTitle })).toHaveAccessibleDescription(capabilities.diagramDescription);
      const image = await page.locator('[data-copper]').first().evaluate((el) => getComputedStyle(el).backgroundImage);
      expect(image).toContain(`diagram-${width === 390 ? 'tall' : 'wide'}-${colorScheme}`);
      const url = image.match(/url\("(.+?)"\)/)![1];
      expect((await page.request.get(url)).status()).toBe(200);
    }
  });

  test('without JavaScript every area shows its details', async ({ browser }) => {
    for (const viewport of [DESKTOP, PHONE]) {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport });
      const page = await context.newPage();
      await page.goto(PREVIEW);
      for (const area of areas) await expect(page.locator('#capabilities').getByText(area.description)).toBeVisible();
      await context.close();
    }
  });
});
