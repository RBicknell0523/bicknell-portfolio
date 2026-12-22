import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { homeProjectPath, projects, work, type CaseSection, type ProjectImage } from '../../src/content/projects';
import { caseStudyPath, navigation } from '../../src/content/site';
import { PREVIEW, runAxe, seedStorage, THEMES } from '../helpers';

/* Case study pages (refinement 2). Their addresses and old /preview redirects are checked in release-routes.spec.ts. */

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

type Kind<K extends CaseSection['kind']> = Extract<CaseSection, { kind: K }>;

/** The one project with this kind of section, or the first of several. */
function find<K extends CaseSection['kind']>(kind: K) {
  for (const project of projects) {
    const section = project.caseStudy.sections.find((s): s is Kind<K> => s.kind === kind);
    if (section) return { path: caseStudyPath(project.id), section };
  }
  throw new Error(`No ${kind} section`);
}

/** Every sentence and title a section shows before anything is pressed. */
function wording(s: CaseSection): string[] {
  const own = [...('text' in s && s.text ? [s.text] : []), ...('note' in s && s.note ? [s.note] : [])];
  if (s.kind === 'compare') return [...own, ...s.ends];
  if (s.kind === 'states') return [...own, s.states[0].note];
  if (s.kind === 'camera') return [...own, ...s.steps.flatMap((x) => [x.title, ...(x.text ? [x.text] : []), ...(x.areas ?? []).flatMap((a) => [a.name, a.detail])])];
  if (s.kind === 'points') return [...own, ...s.items.flatMap((x) => [x.title, x.text, ...(x.list ?? [])])];
  if (s.kind === 'challenge') return [...(s.facts ?? []).flatMap((x) => [x.label, x.value]), ...s.parts.flatMap((x) => [x.label, x.text])];
  return [...own, ...(s.kind === 'deck' ? s.cards : s.steps).flatMap((x) => [x.title, x.text])];
}

function pictures(s: CaseSection): ProjectImage[] {
  switch (s.kind) {
    case 'walkthrough': return s.steps.flatMap((x) => x.screens.map(({ image }) => image));
    case 'states': return s.states.map(({ image }) => image);
    case 'compare': return s.pairs.flatMap(({ images }) => images);
    case 'deck': return s.cards.map(({ image }) => image);
    case 'sides': case 'camera': return s.steps.map(({ image }) => image);
    default: return [];
  }
}

const center = (el: HTMLElement | SVGElement) => el.scrollIntoView({ block: 'center', behavior: 'instant' });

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
      for (const text of [caseStudy.purpose, ...(caseStudy.credit ? [caseStudy.credit] : []), ...caseStudy.contributions, caseStudy.type, caseStudy.role, caseStudy.status, ...caseStudy.tools]) await expect(main.getByText(text, { exact: true }).first(), text).toBeVisible();
      await expect(main.getByRole('listitem').filter({ hasText: work.aiLabel })).toHaveCount(caseStudy.aiAssisted ? 1 : 0);
      await expect(main.getByRole('term').filter({ hasText: /^Process$/ }), 'AI is listed under Built with, not as a process').toHaveCount(0);
      const others = main.getByRole('navigation', { name: work.moreTitle }).getByRole('link');
      await expect(others).toHaveCount(projects.length - 2);
      await expect(main.getByRole('link', { name: work.contactLabel })).toHaveAttribute('href', `${PREVIEW}#contact`);
      for (const section of caseStudy.sections) {
        const region = main.getByRole('region', { name: section.title });
        await expect(region.getByRole('heading', { level: 2, name: section.title })).toBeVisible();
        for (const text of wording(section)) await expect(region.getByText(text, { exact: true }), text).toBeVisible();
      }
      for (const { src } of [project.image, ...(project.front ? [project.front] : []), ...(caseStudy.phone ? [caseStudy.phone] : []), ...caseStudy.sections.flatMap(pictures)]) {
        expect(existsSync(path.join(process.cwd(), 'public', src)), src).toBe(true);
      }
      for (const img of await main.getByRole('img').all()) {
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
    // Phones (Phase 06): edge to edge and nearly full size from the start, growing the last step. Desktop: from a small window.
    test(`the opening picture grows to full size (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(caseStudyPath(projects[0].id));
      const picture = page.locator('[data-case-main]');
      const full = await page.locator('[data-case-pin]').evaluate((el) => el.clientWidth);
      const share = () => picture.evaluate((el, w) => el.getBoundingClientRect().width / w, full);
      if (viewport.width < 768) expect(await share()).toBeGreaterThanOrEqual(0.88);
      else expect(await share()).toBeLessThan(0.65);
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

  const study = find('walkthrough');
  const { steps } = study.section;
  const walk = (page: Page) => page.getByRole('region', { name: study.section.title });

  test('walkthrough, desktop: one phone stays in view and follows the steps', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(study.path);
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
      await page.goto(study.path);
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
    await page.goto(study.path);
    await expect(walk(page).getByRole('img')).toHaveCount(steps.length);
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: DESKTOP });
    const plain = await context.newPage();
    await plain.goto(new URL(study.path, page.url()).href);
    await expect(walk(plain).getByRole('img')).toHaveCount(steps.length);
    await context.close();
  });

  test('two phones, desktop: the one each step is about is in front with its screen', async ({ page }) => {
    const { path: url, section } = find('sides');
    await page.setViewportSize(DESKTOP);
    await page.goto(url);
    const region = page.getByRole('region', { name: section.title });
    for (const { title, image } of [...section.steps, ...section.steps.slice(0, -1).reverse()]) {
      await region.getByRole('listitem').filter({ hasText: title }).evaluate(center);
      await expect(region.locator('[data-front]').getByRole('img', { name: image.alt }), title).toBeVisible();
      await expect(region.getByRole('img'), 'one screen on each phone').toHaveCount(2);
    }
  });

  test('the camera, desktop: shows and zooms into the part each step is about', async ({ page }) => {
    const { path: url, section } = find('camera');
    await page.setViewportSize(DESKTOP);
    await page.goto(url);
    const region = page.getByRole('region', { name: section.title });
    for (const { title, image, view } of section.steps) {
      await region.getByRole('listitem').filter({ hasText: title }).evaluate(center);
      await expect(region.getByRole('img')).toHaveCount(1);
      const img = region.getByRole('img', { name: image.alt });
      await expect.poll(() => img.evaluate((el) => el.getBoundingClientRect().width / el.parentElement!.clientWidth), title).toBeCloseTo(view[0], 1);
    }
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`comparison: the line moves by keyboard and by dragging, and the switch changes the pictures (${viewport.width}px)`, async ({ page }) => {
      const { path: url, section } = find('compare');
      await page.setViewportSize(viewport);
      await page.goto(url);
      const region = page.getByRole('region', { name: section.title });
      const slider = region.getByRole('slider', { name: section.sliderLabel });
      await expect(async () => {
        await slider.focus();
        await page.keyboard.press('Home');
        await expect(slider).toHaveValue('0', { timeout: 500 });
        await page.keyboard.press('ArrowRight');
        await expect(slider).toHaveValue('1', { timeout: 500 });
      }).toPass();
      await region.locator('[data-compare]').evaluate(center);
      const box = (await region.locator('[data-compare]').boundingBox())!;
      const y = box.y + box.height / 3;
      await page.mouse.move(box.x + box.width * 0.2, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.7, y, { steps: 5 });
      await page.mouse.up();
      expect(Math.abs(Number(await slider.inputValue()) - 70)).toBeLessThan(6);
      const line = (await region.locator('[data-compare-line]').boundingBox())!;
      expect(Math.abs((line.x - box.x) / box.width - Number(await slider.inputValue()) / 100)).toBeLessThan(0.02);
      const second = section.pairs[1];
      await region.getByRole('button', { name: second.label }).press('Enter');
      for (const { alt } of second.images) await expect(region.getByRole('img', { name: alt })).toBeVisible();
      await expect(region.getByRole('img')).toHaveCount(2);
    });
  }

  test('a switch between states changes the sentence and the screen', async ({ page }) => {
    const { path: url, section } = find('states');
    await page.goto(url);
    const region = page.getByRole('region', { name: section.title });
    const [, other] = section.states;
    await expect(async () => {
      await region.getByRole('button', { name: other.label }).press('Enter');
      await expect(region.getByText(other.note)).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(region.getByRole('img')).toHaveCount(1);
    await expect(region.getByRole('img', { name: other.image.alt })).toBeVisible();
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`design cards: each one covers the last and fits under the header (${viewport.width}px)`, async ({ page }) => {
      const { path: url, section } = find('deck');
      await page.setViewportSize(viewport);
      await page.goto(url);
      const cards = page.getByRole('region', { name: section.title }).locator('[data-deck] > li');
      await expect(cards).toHaveCount(section.cards.length);
      // The moment the last card stops: its top reaches its own sticky position.
      await cards.last().evaluate((el) => {
        const list = el.parentElement!;
        const end = list.getBoundingClientRect().bottom - parseFloat(getComputedStyle(list, '::after').height);
        scrollBy({ top: end - el.clientHeight - parseFloat(getComputedStyle(el).top), behavior: 'instant' });
      });
      const tops = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
      tops.slice(1).forEach((top, i) => expect(top).toBeGreaterThan(tops[i]));
      await expect(cards.last()).toBeInViewport({ ratio: 0.99 });
      const header = await page.getByRole('banner').evaluate((el) => (['sticky', 'fixed'].includes(getComputedStyle(el).position) ? el.getBoundingClientRect().bottom : 0));
      expect(tops[0]).toBeGreaterThanOrEqual(header - 1);
    });
  }

  test('header and footer links lead back to the homepage sections', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(caseStudyPath(projects[0].id));
    for (const name of ['Primary', 'Footer']) {
      for (const { label, href } of navigation) {
        await expect(page.getByRole('navigation', { name }).getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href.startsWith('#') ? `${PREVIEW}${href}` : href);
      }
    }
    await page.getByRole('link', { name: 'All projects' }).click();
    // Back to this project on the homepage, not to the top of the list (Phase 05).
    await expect(page).toHaveURL(new RegExp(`${homeProjectPath(projects[0])}$`));
    await expect(page.getByRole('heading', { level: 3, name: projects[0].title, exact: true })).toBeInViewport();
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
