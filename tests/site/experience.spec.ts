import { expect, test } from '@playwright/test';
import { certificates, education, roles } from '../../src/content/experience';
import { PREVIEW } from '../helpers';

/* Phase 03G: experience. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('experience', () => {
  test('each role shows its title, figures and approved description', async ({ page }) => {
    await page.goto(PREVIEW);
    for (const role of roles) {
      const article = page.locator('#experience').getByRole('article', { name: role.organization });
      for (const text of [role.title, ...(role.description ? [role.description] : []), ...(role.program ? [role.program] : []), ...(role.focus ?? []), ...(role.duties ?? []).flatMap((d) => [d.name, d.text])]) {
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
    for (const text of [education.school, education.program, education.status, education.description]) {
      await expect(section.getByText(text, { exact: true })).toBeVisible();
    }
    for (const { title, issuer, items } of certificates) {
      const group = section.getByRole('heading', { level: 3, name: title }).locator('..');
      await expect(group.getByRole('listitem')).toHaveText([...items]);
      if (issuer) await expect(group.getByText(issuer, { exact: true })).toBeVisible();
    }
  });

  test('figures sit side by side on phones and fit their column', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PREVIEW);
    for (const role of roles) {
      const cells = await page.locator(`#${role.id} dl:not([data-duties]) > div`).evaluateAll((els) =>
        els.map((el) => ({ top: el.getBoundingClientRect().top, fits: [...el.children].every((c) => c.scrollWidth <= c.clientWidth) })),
      );
      expect(cells).toHaveLength(2);
      expect(cells[0].top).toBe(cells[1].top);
      expect(cells.every((cell) => cell.fits)).toBe(true);
    }
  });

  test('the copper line fills as the page scrolls, and is complete with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const filled = () => page.locator('[data-path-line]').evaluate((el) => new DOMMatrix(getComputedStyle(el, '::after').transform).d);
    const scrollTo = (share: number) =>
      page.locator('[data-path]').evaluate((el, share) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + el.clientHeight * share - innerHeight * 0.57, behavior: 'instant' }), share);
    await page.goto(PREVIEW);
    if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) {
      for (const share of [0.2, 0.7]) {
        await scrollTo(share);
        await expect.poll(filled).toBeCloseTo(share, 1);
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await scrollTo(0);
    await expect.poll(filled).toBe(1);
  });

  // Robert, 2026-12-22: no dates in Professional experience or the About facts. The résumé keeps them.
  test('no dates in Professional experience or the About facts', async ({ page }) => {
    await page.goto(PREVIEW);
    for (const id of ['#experience', '#about']) {
      const text = await page.locator(id).innerText();
      expect(text, id).not.toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b|\b(19|20)\d{2}\b|\bPresent\b|\bsince\b/i);
    }
  });

  test('outdated claims stay off the page', async ({ page }) => {
    await page.goto(PREVIEW);
    const text = await page.getByRole('main').innerText();
    // Robert's service dates give about six years four months, and the teaching role is ongoing.
    expect(text).not.toMatch(/seven years|7 years|August 2026|50\+ students/i);
  });
});
