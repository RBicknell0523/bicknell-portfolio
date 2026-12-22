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
      await expect(article.getByText(project.caseStudy.type, { exact: true })).toBeVisible();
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
    for (const image of projects.flatMap((p) => [p.homeImage ?? p.image, ...(p.front ? [p.front] : [])])) {
      expect(existsSync(path.join(process.cwd(), 'public', image.src)), image.src).toBe(true);
      const img = page.getByRole('img', { name: image.alt, exact: true });
      await expect(img).toHaveAttribute('loading', 'lazy');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('large projects run off alternating edges; the title comes first and nothing covers the text', async ({ page }) => {
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    for (const viewport of [{ width: 1440, height: 900 }, { width: 2560, height: 1300 }, { width: 820, height: 1100 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      const right = await page.evaluate(() => document.documentElement.clientWidth);
      for (const [i, { id }] of featuredProjects.entries()) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        const [title, main, text] = [await box(`#${id}-h`), await box(`#${id} [data-scene-main]`), await box(`#${id} h4`)];
        expect(title.y + title.height, id).toBeLessThanOrEqual(main.y + 60);
        if (i % 2) expect(main.x + main.width, id).toBeGreaterThanOrEqual(right - 2);
        else expect(main.x, id).toBeLessThanOrEqual(2);
        // At the end of its drift the front screen must still clear the text.
        await page.locator(`#${id} h4`).evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
        const front = await box(`#${id} [data-scene-front]`);
        const textNow = await box(`#${id} h4`);
        expect(front.y + front.height, `${id} at ${viewport.width}`).toBeLessThan(textNow.y);
        expect(text.width).toBeGreaterThan(0);
      }
    }
  });

  test('each large project fits on one screen, below the header', async ({ page }) => {
    for (const viewport of [{ width: 2560, height: 1300 }, { width: 1920, height: 950 }, { width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 820, height: 1100 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto(PREVIEW);
      for (const { id } of featuredProjects) {
        const used = await page.locator(`#${id}`).evaluate((el) => {
          const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          return header + el.getBoundingClientRect().bottom - el.querySelector('h3')!.getBoundingClientRect().top;
        });
        expect(used, `${id} at ${viewport.width} x ${viewport.height}`).toBeLessThanOrEqual(viewport.height);
      }
    }
  });

  test('copper pictures are served as made, with a pixel for every pixel they cover', async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(PREVIEW);
    for (const { id } of featuredProjects) {
      const picture = page.locator(`#${id} [data-ribbon-theme]:visible`);
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      const { src, real, shown } = await picture.evaluate(async (img: HTMLImageElement) => ({
        src: img.currentSrc,
        real: (await createImageBitmap(await (await fetch(img.currentSrc)).blob())).width,
        shown: img.offsetWidth * devicePixelRatio,
      }));
      // A second compression by the image service showed as blocks in the metal.
      expect(src).not.toContain('_next/image');
      expect(real, id).toBeGreaterThanOrEqual(shown);
    }
    await page.close();
  });

  test('only the copper picture for the current theme is shown', async ({ page }) => {
    for (const theme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(PREVIEW);
      await expect(page.locator(`[data-ribbon-theme='${theme}']`).first()).toHaveCSS('display', 'block');
      await expect(page.locator(`[data-ribbon-theme='${theme === 'dark' ? 'light' : 'dark'}']`).first()).toHaveCSS('display', 'none');
    }
  });
});
