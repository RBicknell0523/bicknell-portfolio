// Redraws public/images/ribbons/ from the live hero shader (src/lib/copper-engine.ts). Run it after changing the shader.
// Needs a preview build running (ENABLE_DESIGN_PREVIEW=1) and Chrome, which uses the graphics card.
// Usage: node scripts/ribbon-stills.mjs [address] [output folder]
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [address = 'http://localhost:3200', folder = 'public/images/ribbons'] = process.argv.slice(2);
/** Seconds into the animation. The same three moments as the first set of pictures (2026-12-18). */
const MOMENTS = [9.9, 17.5, 25.05];

const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(
  ['dark', 'light'].map(async (theme) => {
    // 3840 x 2160: sharp across a 2560px monitor and on screens with double the pixels.
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, colorScheme: theme });
    await page.addInitScript(() => {
      // Draw on the page, not in the worker (Phase 07), so this hook reaches the shader.
      delete HTMLCanvasElement.prototype.transferControlToOffscreen;
      const gl = WebGLRenderingContext.prototype;
      const { getUniformLocation, uniform1f } = gl;
      let time;
      gl.getUniformLocation = function (program, name) {
        const location = getUniformLocation.call(this, program, name);
        if (name === 't') time = location;
        return location;
      };
      gl.uniform1f = function (location, value) {
        uniform1f.call(this, location, location === time ? (window.at ?? value) : value);
      };
    });
    await page.goto(`${address}/preview`);
    await page.addStyleTag({
      content:
        'body * { visibility: hidden !important } [data-ribbons], [data-ribbons] canvas { visibility: visible !important; opacity: 1 !important; transition: none !important } [data-hero] { background-image: none !important }',
    });
    await page.waitForFunction(() => document.querySelector('[data-ribbons="ready"] canvas')?.dataset.detail === '2');
    for (const [i, moment] of MOMENTS.entries()) {
      await page.evaluate(async (at) => {
        window.at = at;
        const { dataset } = document.querySelector('[data-ribbons] canvas');
        const before = Number(dataset.frame);
        while (Number(dataset.frame) < before + 2) await new Promise(requestAnimationFrame);
      }, moment);
      const shot = await page.screenshot();
      // AVIF in full color detail: WebP left visible steps in the long gradients, at twice the size.
      for (const width of [3840, 1920, 1280]) {
        const info = await sharp(shot).resize(width).avif({ quality: 82, effort: 6, chromaSubsampling: '4:4:4' }).toFile(`${folder}/ribbon-${theme}-${i}-${width}.avif`);
        console.log(`ribbon-${theme}-${i}-${width}.avif  ${Math.round(info.size / 1024)} KB`);
      }
      // For browsers that cannot read AVIF.
      const { size } = await sharp(shot).webp({ quality: 94, effort: 6, smartSubsample: true }).toFile(`${folder}/ribbon-${theme}-${i}-3840.webp`);
      console.log(`ribbon-${theme}-${i}-3840.webp  ${Math.round(size / 1024)} KB`);
    }
  }),
);
await browser.close();
