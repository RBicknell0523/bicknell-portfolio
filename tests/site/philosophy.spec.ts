import { expect, test } from '@playwright/test';
import { philosophy } from '../../src/content/philosophy';
import { caseStudyPath } from '../../src/content/site';
import { PREVIEW } from '../helpers';

/* Phase 03E: development philosophy. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('development philosophy', () => {
  test('shows the approved wording as an ordered list', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#philosophy');
    await expect(section.getByText(philosophy.intro)).toBeVisible();
    const items = section.locator('ol').getByRole('listitem');
    await expect(items).toHaveCount(philosophy.steps.length);
    for (const [i, step] of philosophy.steps.entries()) {
      await expect(items.nth(i).getByRole('heading', { level: 3, name: step.name, exact: true })).toBeVisible();
      await expect(items.nth(i).getByText(step.description)).toBeVisible();
      await expect(items.nth(i).getByText(step.example)).toBeVisible();
      await expect(items.nth(i).getByRole('link')).toHaveAttribute('href', caseStudyPath(step.project));
    }
  });

  for (const { width, across } of [
    { width: 1440, across: true },
    { width: 1024, across: true },
    { width: 768, across: false },
    { width: 320, across: false },
  ]) {
    test(`steps run ${across ? 'across' : 'down'}, and the path joins every one (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(PREVIEW);
      // Go to the section itself, as a visitor would. A fast run down the page can pass it between two frames, and then it is not drawn yet.
      await page.locator('#philosophy ol').evaluate((ol) => ol.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect
        .poll(() =>
          page.locator('#philosophy ol').evaluate((ol, isAcross) => {
            const rect = (el: Element) => el.getBoundingClientRect();
            const markers = [...ol.querySelectorAll('li > span:not([data-trace-line])')].map(rect);
            const lines = [...ol.querySelectorAll('[data-trace-line]')].map(rect);
            if (lines.length !== markers.length - 1) return 'missing lines';
            const near = (a: number, b: number) => Math.abs(a - b) <= 1.5;
            const joined = lines.every((l, i) =>
              isAcross
                ? near(l.left, markers[i].right) && near(l.right, markers[i + 1].left)
                : near(l.top, markers[i].bottom) && near(l.bottom, markers[i + 1].top),
            );
            return joined ? 'joined' : 'gap';
          }, across),
        )
        .toBe('joined');
    });
  }

  test('reduced motion: the path is already drawn', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PREVIEW);
    const transforms = await page.locator('#philosophy [data-trace-line]').evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
    expect(new Set(transforms)).toEqual(new Set(['none']));
  });
});
