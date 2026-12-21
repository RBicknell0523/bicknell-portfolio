// Retakes the Portfolio 2.0 pictures from the running site, and draws the link preview pictures and tab icons.
// Needs a preview build running (ENABLE_DESIGN_PREVIEW=1) and Chrome, which uses the graphics card.
// Usage: node scripts/release-pictures.mjs [address] [homepage path] [share: only the link previews and icons]
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const [address = 'http://127.0.0.1:3100', home = '/preview', only] = process.argv.slice(2);
const PROJECTS = 'public/images/projects';
const SHARE = 'public/images/share';
/** Seconds into the copper animation, so every retake shows the same moment. */
const MOMENT = 6;
/** Each case study's address, which is also its picture's name. */
const CASES = ['liquid-mirror', 'era-lms', 'legacy-leaders-7', 'dark-horde', 'portfolio-2'];

await mkdir(SHARE, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });

/** The first screen, once the copper is at full detail and the changing word reads "precision". */
async function homepage(name, colorScheme, viewport, deviceScaleFactor) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, colorScheme });
  await page.addInitScript((moment) => {
    // Draw on the page, not in the worker, so this hook reaches the shader.
    delete HTMLCanvasElement.prototype.transferControlToOffscreen;
    const gl = WebGLRenderingContext.prototype;
    const { getUniformLocation, uniform1f } = gl;
    let time;
    gl.getUniformLocation = function (program, key) {
      const location = getUniformLocation.call(this, program, key);
      if (key === 't') time = location;
      return location;
    };
    gl.uniform1f = function (location, value) {
      uniform1f.call(this, location, location === time ? moment : value);
    };
  }, MOMENT);
  // A busy graphics card (a game, for example) lowers the copper's detail, so try again until a picture has all of it.
  const fullDetail = () => page.evaluate(() => document.querySelector('[data-ribbons="ready"] canvas')?.dataset.detail === '2');
  let shot;
  for (let attempt = 1; !shot; attempt += 1) {
    if (attempt > 8) throw new Error(`${name}: the copper never reached full detail. Close programs that use the graphics card and run this again.`);
    await page.goto(`${address}${home}`);
    await page.waitForFunction(() => document.querySelector('.kw > [data-active]')?.textContent === 'precision.', null, { timeout: 30_000 });
    await page.waitForTimeout(1500); // the word has slid in and the copper has faded in
    if (!(await fullDetail())) continue;
    const picture = await page.screenshot();
    if (await fullDetail()) shot = picture;
  }
  const { size } = await sharp(shot).webp({ quality: 92, effort: 6, smartSubsample: true }).toFile(`${PROJECTS}/${name}.webp`);
  console.log(`${name}.webp  ${Math.round(size / 1024)} KB`);
  await page.close();
}

/** Everything drawn from the site's own fonts, colors and logo. */
async function branding() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const draw = async (html, file) => {
    await page.waitForTimeout(2000); // React has started, so it won't draw over this
    await page.evaluate(async (content) => {
      const mark = (window.mark ??= document.querySelector('[data-brand] svg').outerHTML);
      document.body.innerHTML = `<div style="position:fixed;inset:0;overflow:hidden;background:#060608;color:#f5f2ed;font-family:var(--font-inter)">${content.replace('{mark}', mark)}</div>`;
      document.querySelectorAll('[data-brand-shine]').forEach((el) => el.remove());
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    }, html);
    const shot = await page.screenshot();
    const { size } = await sharp(shot).jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(`${SHARE}/${file}.jpg`);
    console.log(`${file}.jpg  ${Math.round(size / 1024)} KB`);
  };
  const style = `<style>.m{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:18px;font-size:28px;font-weight:600}.m svg{width:60px;height:60px}
    .t{position:absolute;left:72px;bottom:62px;margin:0}.t b{display:block;font:800 var(--s)/.9 var(--font-big-shoulders);text-transform:uppercase}.t span{display:block;margin-top:26px;font-size:30px;color:#cfc6bd}</style>`;
  await page.goto(`${address}${home}`);
  await draw(
    `${style}<img src="/images/ribbons/ribbon-dark-0-1920.avif" style="position:absolute;right:-240px;top:-60px;width:1320px;max-width:none"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#060608 18%,rgb(6 6 8/.75) 48%,transparent 78%)"></div>
     <div class="m">{mark}</div><p class="t" style="--s:150px"><b>Robert<br>Bicknell</b><span>Full-Stack Developer · U.S. Army Veteran</span></p>`,
    'home',
  );
  for (const id of CASES) {
    await page.goto(`${address}${home}/work/${id}`);
    const title = await page.locator('h1').innerText();
    await page.evaluate(() => delete window.mark);
    await draw(
      `${style}<img src="/images/projects/${id}.webp" style="position:absolute;left:560px;top:96px;width:800px;max-width:none;border-radius:14px;outline:1px solid rgb(255 255 255/.16);box-shadow:0 30px 80px #000">
       <div class="m">{mark}<span>Robert Bicknell</span></div><p class="t" style="--s:${title.length > 16 ? 84 : 104}px;width:460px"><b>${title}</b><span>Case study</span></p>`,
      id,
    );
  }
  await page.close();
}

/** The RB monogram on its obsidian tile. The same paths as src/components/site/BrandMark.tsx. */
async function icons() {
  const svg = sharp('src/app/(preview)/icon1.svg', { density: 900 });
  await svg.clone().resize(96).png().toFile('src/app/(preview)/icon2.png');
  // iPhones round the corners themselves, so the tile fills the square.
  await svg.clone().resize(180).flatten({ background: '#060608' }).png().toFile('src/app/(preview)/apple-icon.png');
}

if (only !== 'share') {
  await homepage('portfolio-2', 'dark', { width: 1440, height: 900 }, 2);
  await homepage('portfolio-2-light', 'light', { width: 1440, height: 900 }, 2);
  await homepage('portfolio-2-phone', 'dark', { width: 390, height: 844 }, 3);
}
await branding();
await icons();
await browser.close();
