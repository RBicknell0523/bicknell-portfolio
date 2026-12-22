import { expect, test } from '@playwright/test';
import { about } from '../../src/content/about';
import { roles } from '../../src/content/experience';
import { PREVIEW } from '../helpers';

/* Phase 03C: About. Axe, outlines, reflow, no-JS and hydration checks for the whole page are in navigation-hero.spec.ts. */

test.describe('about', () => {
  test('shows all the approved wording', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#about');
    for (const text of [about.lead, ...about.paragraphs, about.closing]) {
      await expect(section.getByText(text, { exact: true })).toBeVisible();
    }
  });

  test('current role matches the experience section and links to it', async ({ page }) => {
    await page.goto(PREVIEW);
    const section = page.locator('#about');
    for (const text of [roles[0].title, roles[0].organization, roles[0].program!, roles[0].since!]) {
      await expect(section.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(section.getByRole('link', { name: 'See my experience' })).toHaveAttribute('href', '#experience');
  });

  test('portrait loads only when needed, with a description (M3)', async ({ page }) => {
    await page.goto(PREVIEW);
    const portrait = page.getByRole('img', { name: about.portrait.alt });
    await expect(portrait).toHaveAttribute('loading', 'lazy');
    await portrait.scrollIntoViewIfNeeded();
    await expect.poll(() => portrait.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  });

  test('portrait sits beside the story on desktop, and above the heading on phones, without covering words', async ({ page }) => {
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PREVIEW);
    const beside = await box('#about [data-portrait]');
    // It has faded out by its last 2%.
    expect(beside.x + beside.width * 0.98).toBeLessThanOrEqual((await box('#about-h')).x + 2);
    expect(beside.height).toBeGreaterThanOrEqual(900);
    await page.setViewportSize({ width: 390, height: 844 });
    const portrait = await box('#about [data-portrait]');
    // Only the heading overlaps the faded foot of the picture.
    expect((await box('#about-h')).y).toBeGreaterThan(portrait.y + portrait.height * 0.8);
    expect((await box('#about p')).y).toBeGreaterThanOrEqual(portrait.y + portrait.height);
  });
});
