// Draws the copper for the Capabilities diagram from the mockup. Run build.mjs first, then: node docs/portfolio-2/concepts/capabilities/render-ribbons.mjs
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const out = fileURLToPath(new URL('../../../../public/images/ribbons/', import.meta.url));
const browser = await chromium.launch();
for (const [shape, width, height, deviceScaleFactor] of [['wide', 2560, 1300, 1], ['tall', 390, 844, 2.5]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
  await page.goto(new URL('index.html', import.meta.url).href);
  for (const theme of ['dark', 'light']) {
    await page.evaluate(([shape, theme]) => {
      document.documentElement.dataset.theme = theme;
      document.querySelector(`.${shape} g[mask]`)?.remove();
    }, [shape, theme]);
    // Only the copper, at full strength, on nothing.
    await page.addStyleTag({ content: `*{background:none!important}body *{visibility:hidden}.${shape},.${shape} svg,.${shape} svg *{visibility:visible}.rest{opacity:1!important}.${shape} svg{overflow:hidden!important}` });
    const png = await page.locator(`.${shape}`).screenshot({ omitBackground: true });
    const file = await sharp(png).webp({ quality: 82, alphaQuality: 90 }).toFile(`${out}diagram-${shape}-${theme}.webp`);
    console.log(shape, theme, file.width, file.height, file.size);
  }
  await page.close();
}
await browser.close();
