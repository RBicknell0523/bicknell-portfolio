import { expect, test, type Page } from '@playwright/test';
import { capabilities, diagramLabels } from '../../src/content/capabilities';
import { projects } from '../../src/content/projects';
import { PREVIEW } from '../helpers';

/* Phase 03D: capabilities. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const highlighted = (page: Page) =>
  page.locator('#capabilities [data-node][data-on]').evaluateAll((els) => els.map((el) => el.getAttribute('data-node')).sort());

test.describe('capabilities', () => {
  for (const viewport of [DESKTOP, PHONE]) {
    test(`shows all the approved wording (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      const section = page.locator('#capabilities');
      await expect(section.getByText(capabilities.intro)).toBeVisible();
      for (const area of capabilities.areas) {
        await expect(section.getByRole('heading', { level: 3, name: area.name, exact: true })).toBeVisible();
        await expect(section.getByText(area.description)).toBeVisible();
        await expect(section.getByRole('list', { name: `${area.name} tools` }).getByRole('listitem')).toHaveText(area.tools);
      }
    });
  }

  test('selecting an area highlights its parts, by mouse and keyboard', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW);
    const section = page.locator('#capabilities');
    const button = (name: string) => section.getByRole('button', { name, exact: true });
    await expect(button(capabilities.areas[0].name)).toHaveAttribute('aria-pressed', 'true');
    for (const [i, area] of capabilities.areas.entries()) {
      // A click on the description counts too: the whole row is the target.
      if (i % 2) {
        await button(area.name).focus();
        await page.keyboard.press('Enter');
      } else {
        const box = (await section.getByText(area.description).boundingBox())!;
        await section.getByText(area.description).scrollIntoViewIfNeeded();
        const now = (await section.getByText(area.description).boundingBox()) ?? box;
        await page.mouse.click(now.x + 20, now.y + now.height / 2);
      }
      await expect(button(area.name)).toHaveAttribute('aria-pressed', 'true');
      await expect(section.getByRole('button', { pressed: true })).toHaveCount(1);
      expect(await highlighted(page)).toEqual([...area.covers].sort());
      await expect(section.locator('[aria-live]')).toHaveText(`${area.name}: ${area.covers.map((id) => diagramLabels[id].name).join(' and ')}`);
    }
  });

  test('every area links to real project examples, without changing the selection', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PREVIEW);
    const section = page.locator('#capabilities');
    for (const area of capabilities.areas) {
      const items = section.getByRole('list', { name: `${area.name} examples` }).getByRole('listitem');
      await expect(items).toHaveCount(area.examples.length);
      for (const [i, { project, detail }] of area.examples.entries()) {
        const link = items.nth(i).getByRole('link', { name: projects.find((p) => p.id === project)!.title });
        await expect(link).toHaveAttribute('href', `#${project}`);
        await expect(page.locator(`article#${project}`)).toHaveCount(1);
        await expect(items.nth(i)).toContainText(detail);
      }
    }
    // The last area is not selected: its link must win over the row-wide button.
    const last = capabilities.areas[3];
    await section.getByRole('list', { name: `${last.name} examples` }).getByRole('link').first().click();
    await expect(page).toHaveURL(new RegExp(`#${last.examples[0].project}$`));
    await expect(section.getByRole('button', { name: capabilities.areas[0].name })).toHaveAttribute('aria-pressed', 'true');
  });

  test('phones get the diagram first, with its buttons and result in one screen', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PREVIEW);
    const section = page.locator('#capabilities');
    const buttons = section.getByRole('group', { name: 'Areas' }).getByRole('button');
    await expect(buttons).toHaveText(capabilities.areas.map((a) => a.name));
    await expect(section.getByRole('button')).toHaveCount(capabilities.areas.length);
    for (const [i, area] of capabilities.areas.entries()) {
      await buttons.nth(i).click();
      await expect(section.getByRole('button', { pressed: true })).toHaveText(area.name);
      expect(await highlighted(page)).toEqual([...area.covers].sort());
    }
    const top = (await buttons.first().boundingBox())!.y;
    const diagram = (await section.getByRole('img', { name: capabilities.diagramTitle }).boundingBox())!;
    expect(diagram.y + diagram.height - top).toBeLessThan(PHONE.height);
    expect((await section.getByRole('heading', { level: 3 }).first().boundingBox())!.y).toBeGreaterThan(diagram.y + diagram.height);
  });

  test('the hint shows once at every size, and each row says what it does on desktop', async ({ page }) => {
    const section = page.locator('#capabilities');
    await page.goto(PREVIEW);
    for (const viewport of [DESKTOP, PHONE]) {
      await page.setViewportSize(viewport);
      await expect(section.getByText(capabilities.hint).filter({ visible: true })).toHaveCount(1);
    }
    await page.setViewportSize(DESKTOP);
    await expect(section.getByText(capabilities.shown).filter({ visible: true })).toHaveCount(1);
    await expect(section.getByText(capabilities.show).filter({ visible: true })).toHaveCount(capabilities.areas.length - 1);
  });

  test('diagram has a text description and stays readable on phones', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PREVIEW);
    const diagram = page.getByRole('img', { name: capabilities.diagramTitle });
    await expect(diagram).toHaveAccessibleDescription(capabilities.diagramDescription);
    const smallest = await diagram.evaluate((svg: SVGSVGElement) => {
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      return Math.min(...[...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale));
    });
    expect(smallest).toBeGreaterThanOrEqual(9);
    // Every label fits inside its box.
    const overflowing = await diagram.evaluate((svg) =>
      [...svg.querySelectorAll('[data-node]')].filter((g) => {
        const right = g.querySelector('rect')!.getBoundingClientRect().right;
        return [...g.querySelectorAll('text')].some((t) => t.getBoundingClientRect().right > right);
      }).length,
    );
    expect(overflowing).toBe(0);
  });
});
