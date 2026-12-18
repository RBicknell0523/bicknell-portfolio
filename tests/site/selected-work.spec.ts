import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { archiveProjects, cardProjects, featuredProjects, projects, work } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';
import { PREVIEW } from '../helpers';

/* Selected work (Phase 03B, reworked in refinement 2). Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('selected work', () => {
  test('the lineup is three large projects, then cards', () => {
    expect(featuredProjects.map((p) => p.id)).toEqual(['liquid-mirror', 'era-lms', 'legacy-leaders-7']);
    expect(cardProjects.map((p) => p.id)).toEqual(['dark-horde', 'portfolio-2']);
  });

  test('every project shows its description, my part and a case study link', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#projects');
    await expect(section.getByText(work.intro)).toBeVisible();
    for (const project of projects) {
      const article = section.getByRole('article', { name: project.title });
      await expect(article.getByText(project.description)).toBeVisible();
      for (const item of project.part) await expect(article.getByText(item, { exact: true }), `${project.title}: ${item}`).toBeVisible();
      await expect(article.getByRole('link', { name: new RegExp(`^Read the case study\\s?: ${project.title}$`) })).toHaveAttribute('href', caseStudyPath(project.id));
      await expect(article.getByRole('link')).toHaveCount(project.link ? 2 : 1);
      // Secondary details live in the case study.
      await expect(article.getByText(project.caseStudy.status, { exact: true })).toHaveCount(0);
    }
    for (const project of archiveProjects) {
      await expect(section.getByRole('heading', { level: 4, name: project.title })).toBeVisible();
      await expect(section.getByText(project.description)).toBeVisible();
    }
  });

  test('AI-assisted development is stated once, in plain sight', async ({ page }) => {
    await page.goto(PREVIEW);
    await expect(page.getByText(/AI-assisted/)).toHaveCount(1);
    await expect(page.locator('#projects').getByText(work.aiNote)).toBeVisible();
  });

  test('links have unique names; outside links say they open a new tab, and are safe (S6)', async ({ page }) => {
    await page.goto(PREVIEW);
    const links = page.locator('#projects').getByRole('link');
    const names = await links.evaluateAll((els) => els.map((el) => el.textContent));
    expect(new Set(names).size).toBe(names.length);
    const outside = page.locator('#projects a[target="_blank"]');
    await expect(outside).toHaveCount(projects.filter((p) => p.link).length + archiveProjects.length);
    await expect(links).toHaveCount((await outside.count()) + projects.length);
    for (const link of await outside.all()) {
      await expect(link).toHaveAccessibleName(/opens in a new tab/);
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('href', /^https:\/\//);
    }
  });

  test('images are real files that load, with a description, and wait until needed (M3)', async ({ page }) => {
    await page.goto(PREVIEW);
    for (const { image } of projects) {
      if (!image) continue;
      expect(existsSync(path.join(process.cwd(), 'public', image.src)), image.src).toBe(true);
      const img = page.getByRole('img', { name: image.alt, exact: true });
      await expect(img).toHaveAttribute('loading', 'lazy');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('a project without a screenshot shows its features, never an empty frame', async ({ page }) => {
    for (const p of projects) expect(Boolean(p.image) || Boolean(p.features?.length), p.title).toBe(true);
    await page.goto(PREVIEW);
    for (const p of projects.filter((x) => !x.image)) {
      await expect(page.getByRole('list', { name: `${p.title} features` }).getByRole('listitem')).toHaveText(p.features!.map((f) => f.name));
    }
  });

  test('picture sits beside the text on desktop and above it on phones', async ({ page }) => {
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PREVIEW);
    expect((await box('#liquid-mirror img')).x).toBeLessThan((await box('#liquid-mirror-h')).x);
    // The second project swaps sides, so the list doesn't repeat one layout.
    expect((await box('#era-lms img')).x).toBeGreaterThan((await box('#era-lms-h')).x);
    expect((await box('#dark-horde')).y).toBe((await box('#portfolio-2')).y);
    await page.setViewportSize({ width: 390, height: 844 });
    for (const { id, image } of projects) {
      if (image) expect((await box(`#${id} img`)).y, id).toBeLessThan((await box(`#${id}-h`)).y);
    }
  });
});
