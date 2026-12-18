import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { archiveProjects, featuredProjects, work } from '../../src/content/projects';
import { PREVIEW } from '../helpers';

/* Phase 03B: selected work. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('selected work', () => {
  test('every project shows its approved description, facts and link', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#projects');
    await expect(section.getByText(work.intro)).toBeVisible();
    for (const project of featuredProjects) {
      const article = section.getByRole('article', { name: project.title });
      await expect(article.getByText(project.description)).toBeVisible();
      for (const fact of [project.type, project.status, ...(project.part ?? []), ...project.tools]) {
        await expect(article.getByText(fact, { exact: true }), `${project.title}: ${fact}`).toBeVisible();
      }
      await expect(article.getByText(work.aiNote)).toHaveCount(project.aiAssisted ? 1 : 0);
      await expect(article.getByRole('link')).toHaveCount(project.link ? 1 : 0);
    }
    for (const project of archiveProjects) {
      await expect(section.getByRole('heading', { level: 4, name: project.title })).toBeVisible();
      await expect(section.getByText(project.description)).toBeVisible();
    }
  });

  test('links have unique names, say they open a new tab, and are safe (S6)', async ({ page }) => {
    await page.goto(PREVIEW);
    const links = page.locator('#projects').getByRole('link');
    await expect(links).toHaveCount(featuredProjects.filter((p) => p.link).length + archiveProjects.length);
    const names = await links.evaluateAll((els) => els.map((el) => el.textContent));
    expect(new Set(names).size).toBe(names.length);
    for (const link of await links.all()) {
      await expect(link).toHaveAccessibleName(/opens in a new tab/);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('href', /^https:\/\//);
    }
  });

  test('images are real files that load, with a description, and wait until needed (M3)', async ({ page }) => {
    const images = featuredProjects.flatMap((p) => [...(p.image ? [p.image] : []), ...(p.details ?? [])]);
    for (const { src } of images) expect(existsSync(path.join(process.cwd(), 'public', src)), src).toBe(true);
    await page.goto(PREVIEW);
    for (const { alt } of images) {
      const img = page.getByRole('img', { name: alt, exact: true });
      await expect(img).toHaveAttribute('loading', 'lazy');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('a project without a screenshot shows its features, never an empty frame', async ({ page }) => {
    for (const p of featuredProjects) expect(Boolean(p.image) || Boolean(p.features?.length), p.title).toBe(true);
    await page.goto(PREVIEW);
    for (const p of featuredProjects.filter((x) => !x.image)) {
      const article = page.getByRole('article', { name: p.title });
      for (const { detail } of p.features!) await expect(article.getByText(detail)).toBeVisible();
    }
  });

  test('image sits beside the text on desktop and below it on phones', async ({ page }) => {
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PREVIEW);
    expect((await box('#legacy-leaders-7 img')).x).toBeLessThan((await box('#legacy-leaders-7-h')).x);
    // The second project swaps sides, so the list doesn't repeat one layout.
    expect((await box('#dark-horde dl[data-theme]')).x).toBeGreaterThan((await box('#dark-horde-h')).x);
    await page.setViewportSize({ width: 390, height: 844 });
    expect((await box('#legacy-leaders-7 img')).y).toBeGreaterThan((await box('#legacy-leaders-7-h')).y);
  });
});
