import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { projects, work } from '../../src/content/projects';
import { caseStudyPath, navigation } from '../../src/content/site';
import { PREVIEW, runAxe, seedStorage, THEMES } from '../helpers';

/* Case study pages (refinement 2). The 404 without the preview flag is checked in production-isolation.spec.ts. */

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

test.describe('case studies', () => {
  for (const project of projects) {
    const { caseStudy } = project;

    test(`${project.title}: shows its facts, details and pictures`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(caseStudyPath(project.id));
      const main = page.getByRole('main');
      await expect(page).toHaveTitle(`${project.title} | Robert Bicknell`);
      await expect(main.getByRole('heading', { level: 1, name: project.title })).toBeVisible();
      await expect(main.getByText(project.description)).toBeVisible();
      for (const text of [...project.part, caseStudy.type, caseStudy.status, ...caseStudy.tools]) await expect(main.getByText(text, { exact: true }).first(), text).toBeVisible();
      await expect(main.getByRole('listitem').filter({ hasText: work.aiLabel })).toHaveCount(caseStudy.aiAssisted ? 1 : 0);
      await expect(main.getByText('Process', { exact: true })).toHaveCount(0);
      for (const { title, text } of caseStudy.details) {
        await expect(main.getByText(title, { exact: true })).toBeVisible();
        await expect(main.getByText(text)).toBeVisible();
      }
      for (const { name, detail } of project.features ?? []) {
        await expect(main.getByText(name, { exact: true })).toBeVisible();
        await expect(main.getByText(detail)).toBeVisible();
      }
      if (caseStudy.note) await expect(main.getByText(caseStudy.note)).toBeVisible();
      for (const { src, alt } of [project.image, ...(caseStudy.phone ? [caseStudy.phone] : []), ...caseStudy.gallery]) {
        expect(existsSync(path.join(process.cwd(), 'public', src)), src).toBe(true);
        const img = main.getByRole('img', { name: alt, exact: true });
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
      }
      const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => Number(h.tagName[1])));
      levels.slice(1).forEach((l, i) => expect(l - levels[i]).toBeLessThanOrEqual(1));
      expect(errors).toEqual([]);
    });

    test(`${project.title}: no axe violations or sideways scrolling, both themes and sizes`, async ({ page }) => {
      for (const theme of THEMES) {
        await seedStorage(page, 'localStorage', 'theme', theme);
        for (const viewport of [PHONE, DESKTOP]) {
          await page.setViewportSize(viewport);
          await page.goto(caseStudyPath(project.id));
          await page.waitForTimeout(1300); // header entrance
          expect(await runAxe(page), `${theme} ${viewport.width}`).toEqual([]);
        }
      }
      await page.setViewportSize({ width: 320, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }

  for (const viewport of [PHONE, DESKTOP]) {
    test(`the opening picture grows from a small window to full size (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(caseStudyPath(projects[0].id));
      const picture = page.locator('[data-case-main]');
      const full = await page.locator('[data-case-pin]').evaluate((el) => el.clientWidth);
      const share = () => picture.evaluate((el, w) => el.getBoundingClientRect().width / w, full);
      expect(await share()).toBeLessThan(0.65);
      const shares = [await share()];
      const height = await page.locator('[data-case-show]').evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
      for (let y = 100; y < height && shares.at(-1)! < 0.999; y += 60) {
        await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(40);
        shares.push(await share());
      }
      expect(shares.at(-1)).toBeGreaterThan(0.999);
      shares.slice(1).forEach((s, i) => expect(s).toBeGreaterThanOrEqual(shares[i] - 0.001));
      await expect(picture, 'whole picture on screen at full size').toBeInViewport({ ratio: 0.99 });
    });
  }

  test('with reduced motion the opening picture is full size from the start', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(caseStudyPath(projects[0].id));
    const widths = await page.evaluate(() => ['[data-case-main]', '[data-case-pin]'].map((s) => document.querySelector(s)!.getBoundingClientRect().width));
    expect(widths[0]).toBeCloseTo(widths[1], 0);
    await expect(page.locator('[data-case-phone]')).toHaveCSS('opacity', '1');
  });

  const study = projects.find(({ caseStudy }) => caseStudy.walkthrough)!;
  const steps = study.caseStudy.walkthrough!.steps;
  const walk = (page: Page) => page.getByRole('region', { name: study.caseStudy.walkthrough!.title });

  test('walkthrough, desktop: one phone stays in view and follows the steps', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(caseStudyPath(study.id));
    for (const { title, text, screens } of [...steps, ...steps.slice(0, -1).reverse()]) {
      const step = walk(page).getByRole('listitem').filter({ hasText: title });
      await step.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(step.getByText(text)).toBeInViewport({ ratio: 1 });
      const img = walk(page).getByRole('img', { name: screens[0].image.alt });
      await expect(img, title).toBeVisible();
      await expect(walk(page).getByRole('img'), 'only one screen once the fade ends').toHaveCount(1);
      await expect(img).toBeInViewport({ ratio: 0.99 });
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`walkthrough: the switch changes the screen by keyboard (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(caseStudyPath(study.id));
      const { title, switchLabel, screens } = steps.find((s) => s.screens.length > 1)!;
      const step = walk(page).getByRole('listitem').filter({ hasText: title });
      await step.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const group = step.getByRole('group', { name: switchLabel });
      await expect(async () => {
        await group.getByRole('button', { name: screens[1].label }).press('Enter');
        await expect(group.getByRole('button', { name: screens[1].label })).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
      }).toPass();
      await expect(step.getByText(screens[1].note!)).toBeVisible();
      await expect(walk(page).getByRole('img', { name: screens[1].image.alt })).toBeVisible();
      await expect(walk(page).getByRole('img', { name: screens[0].image.alt })).toHaveCount(0);
    });
  }

  test('walkthrough: each step has its own picture on phones and without JavaScript', async ({ page, browser }) => {
    await page.setViewportSize(PHONE);
    await page.goto(caseStudyPath(study.id));
    await expect(walk(page).getByRole('img')).toHaveCount(steps.length);
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: DESKTOP });
    const plain = await context.newPage();
    await plain.goto(new URL(caseStudyPath(study.id), page.url()).href);
    await expect(walk(plain).getByRole('img')).toHaveCount(steps.length);
    await context.close();
  });

  test('header and footer links lead back to the homepage sections', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(caseStudyPath(projects[0].id));
    for (const name of ['Primary', 'Footer']) {
      for (const { label, href } of navigation) {
        await expect(page.getByRole('navigation', { name }).getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href.startsWith('#') ? `${PREVIEW}${href}` : href);
      }
    }
    await page.getByRole('link', { name: 'All projects' }).click();
    await expect(page).toHaveURL(/\/preview#projects$/);
    await expect(page.locator('#projects-h')).toBeInViewport();
  });

  test('"Next project" goes through every case study and back to the first', async ({ page }) => {
    await page.goto(caseStudyPath(projects[0].id));
    for (let i = 1; i <= projects.length; i++) {
      const next = projects[i % projects.length];
      await page.getByRole('link', { name: `Next project ${next.title}` }).click();
      await expect(page.getByRole('heading', { level: 1, name: next.title })).toBeVisible();
    }
  });

  test('an unknown project is a 404', async ({ request }) => {
    expect((await request.get(caseStudyPath('nope'))).status()).toBe(404);
  });
});
