import { expect, test } from '@playwright/test';
import { certificates, education, roles } from '../../src/content/experience';
import { PREVIEW } from '../helpers';

/* Phase 03G: experience. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('experience', () => {
  test('each role shows its title, dates, figures and approved description', async ({ page }) => {
    await page.goto(PREVIEW);
    for (const role of roles) {
      const article = page.locator('#experience').getByRole('article', { name: role.organization });
      for (const text of [role.title, role.dates, role.description, ...(role.program ? [role.program] : []), ...role.focus]) {
        await expect(article.getByText(text, { exact: true }), text).toBeVisible();
      }
      for (const { value, label } of role.figures) {
        await expect(article.locator('dl > div').filter({ hasText: label }).locator('dd')).toHaveText(value);
      }
    }
  });

  test('education and both certificate groups are listed separately', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#experience');
    for (const text of [education.school, education.program, education.dates, education.status, education.description]) {
      await expect(section.getByText(text, { exact: true })).toBeVisible();
    }
    for (const { title, items } of certificates) {
      const group = section.getByRole('heading', { level: 3, name: title }).locator('..');
      await expect(group.getByRole('listitem')).toHaveText([...items]);
    }
  });

  test('figures sit side by side on phones and fit their column', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PREVIEW);
    for (const role of roles) {
      const cells = await page.locator(`#${role.id} dl > div`).evaluateAll((els) =>
        els.map((el) => ({ top: el.getBoundingClientRect().top, fits: [...el.children].every((c) => c.scrollWidth <= c.clientWidth) })),
      );
      expect(cells).toHaveLength(2);
      expect(cells[0].top).toBe(cells[1].top);
      expect(cells.every((cell) => cell.fits)).toBe(true);
    }
  });

  test('outdated claims stay off the page', async ({ page }) => {
    await page.goto(PREVIEW);
    const text = await page.getByRole('main').innerText();
    // Robert's service dates give about six years four months, and the teaching role is ongoing.
    expect(text).not.toMatch(/seven years|7 years|August 2026|50\+ students/i);
  });
});
