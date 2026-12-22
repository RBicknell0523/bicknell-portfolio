#!/usr/bin/env node
/*
  Phase 03 screenshots of the homepage (/preview until Phase 8E) at 390 and 1440px in both themes, plus the open phone menu.
  Needs a running build: node scripts/preview-screenshots.mjs [baseUrl] [outDir]
*/
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:3100';
const out = process.argv[3] ?? 'docs/portfolio-2/evidence/phase-03';
const browser = await chromium.launch();

for (const colorScheme of ['dark', 'light']) {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2200); // entrance and ribbon fade-in finish
    await page.screenshot({ path: `${out}/hero-${width}-${colorScheme}.png`, fullPage: false });
    if (width === 390) {
      await page.locator('summary').click();
      await page.screenshot({ path: `${out}/menu-${width}-${colorScheme}.png` });
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.scrollTo(0, 560));
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/hero-foot-${width}-${colorScheme}.png` });
    } else {
      await page.evaluate(() => document.getElementById('capabilities').scrollIntoView());
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/header-scrolled-${width}-${colorScheme}.png` });
    }
    await page.close();
  }
}
await browser.close();
