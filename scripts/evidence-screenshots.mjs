#!/usr/bin/env node
/*
  Representative screenshots for review evidence (390 and 1440 px, dark and light, forced colours).
  Needs a production server with ENABLE_DESIGN_PREVIEW=1 (default http://127.0.0.1:3200).
  Usage: node scripts/evidence-screenshots.mjs [base] [outDir]
*/
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:3200';
const out = process.argv[3] ?? 'docs/portfolio-2/evidence/phase-02-remediation/screenshots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const shots = [];
for (const width of [390, 1440]) {
  for (const colorScheme of ['dark', 'light']) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme });
    await page.goto(`${base}/design-system`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.documentElement.classList.contains('entered'));
    const file = `${out}/design-system-${width}-${colorScheme}.png`;
    await page.screenshot({ path: file });
    shots.push(file);
    // Copper controls, keyboard-focused, to show the outline and the button gradient.
    await page.locator('#controls').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200); // let the 700ms mask reveal finish
    await page.getByRole('button', { name: 'Copper' }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await page.locator('#controls').screenshot({ path: `${out}/controls-focus-${width}-${colorScheme}.png` });
    shots.push(`${out}/controls-focus-${width}-${colorScheme}.png`);
    await page.close();
  }
}
// Forced colours (Windows high contrast emulation): focus outline must remain.
const fc = await browser.newPage({ viewport: { width: 1440, height: 900 }, forcedColors: 'active' });
await fc.goto(`${base}/design-system`, { waitUntil: 'networkidle' });
await fc.locator('#controls').scrollIntoViewIfNeeded();
await fc.waitForTimeout(1200);
await fc.getByRole('button', { name: 'Copper' }).focus();
await fc.keyboard.press('Shift+Tab');
await fc.keyboard.press('Tab');
await fc.locator('#controls').screenshot({ path: `${out}/controls-forced-colors-1440.png` });
shots.push(`${out}/controls-forced-colors-1440.png`);
// Live homepage, unchanged (isolation).
const home = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await home.goto(base + '/', { waitUntil: 'networkidle' });
await home.screenshot({ path: `${out}/homepage-1440.png` });
shots.push(`${out}/homepage-1440.png`);
await browser.close();
console.log(shots.join('\n'));
