import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { caseStudyPath } from '../../src/content/site';

/*
  Platform-independent style baseline for the live homepage controls (Codex re-review P3).
  Browsers serialise the same colour differently (oklab vs rgb) and round slightly differently
  per OS, so values are normalised in the page (colours to RGBA via canvas, pill radii to
  "full") and compared with small tolerances: +-2/255 per channel, +-0.02 alpha, +-0.5px.
  Rewrite the baseline only on purpose: UPDATE_CONTROL_BASELINE=1 npx playwright test -g "look the same" --project=chromium
*/
const CONTROL_BASELINE = path.join(process.cwd(), 'tests', 'design-system', 'fixtures', 'homepage-controls.json');
type Rgba = [number, number, number, number];
type ControlStyle = {
  tag: string;
  label: string;
  color: Rgba;
  background: Rgba;
  border: Rgba;
  borderWidth: number;
  radius: number | 'full';
  fontSize: number;
  fontWeight: number;
  paddingTop: number;
  paddingLeft: number;
  height: number;
};

async function readControlStyles(page: Page): Promise<ControlStyle[]> {
  return page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (c: string): [number, number, number, number] => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return a === 0 ? [0, 0, 0, 0] : [r, g, b, Math.round((a / 255) * 100) / 100];
    };
    const px = (v: string) => parseFloat(v) || 0;
    return [...document.querySelectorAll<HTMLElement>('main button, main input, main textarea, main a[class*="inline-flex"]')].map((el) => {
      const cs = getComputedStyle(el);
      const radius = px(cs.borderTopLeftRadius);
      return {
        tag: el.tagName,
        label: (el.getAttribute('aria-label') ?? el.textContent ?? el.getAttribute('name') ?? '').trim().slice(0, 24),
        color: rgba(cs.color),
        background: rgba(cs.backgroundColor),
        border: rgba(cs.borderTopColor),
        borderWidth: px(cs.borderTopWidth),
        radius: radius >= 9999 ? 'full' : radius,
        fontSize: px(cs.fontSize),
        fontWeight: Number(cs.fontWeight),
        paddingTop: px(cs.paddingTop),
        paddingLeft: px(cs.paddingLeft),
        height: px(cs.height),
      };
    });
  });
}

function expectControlStyleClose(actual: ControlStyle, expected: ControlStyle) {
  const where = `${expected.tag} "${expected.label}"`;
  for (const key of ['color', 'background', 'border'] as const) {
    actual[key].forEach((v, i) => {
      const tolerance = i === 3 ? 0.02 : 2;
      expect(Math.abs(v - expected[key][i]), `${where} ${key}[${i}] ${v} vs ${expected[key][i]}`).toBeLessThanOrEqual(tolerance);
    });
  }
  for (const key of ['borderWidth', 'fontSize', 'paddingTop', 'paddingLeft', 'height'] as const) {
    expect(Math.abs(actual[key] - expected[key]), `${where} ${key}`).toBeLessThanOrEqual(0.5);
  }
  expect(actual.fontWeight, `${where} fontWeight`).toBe(expected.fontWeight);
  if (expected.radius === 'full') expect(actual.radius, `${where} radius`).toBe('full');
  else expect(Math.abs((actual.radius as number) - expected.radius), `${where} radius`).toBeLessThanOrEqual(0.5);
}
import { DS, PREVIEW } from '../helpers';

/*
  The live homepage must keep its own styles, fonts and behaviour while Phase 02 lives on the
  preview route, and shared ui/ changes must not alter its controls (except focus styling).
*/
const CASE_STUDIES = projects.map(({ id }) => caseStudyPath(id));

test.describe('production isolation', () => {
  test('live homepage renders with its own styles and fonts, no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle('Robert Bicknell — Full Stack Developer');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Robert Bicknell');
    const r = await page.evaluate(() => ({
      darkClass: document.documentElement.classList.contains('dark'),
      // design-system tokens must not leak into the live site
      copperToken: getComputedStyle(document.documentElement).getPropertyValue('--cu-1').trim(),
      bodyFont: getComputedStyle(document.body).fontFamily,
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    }));
    expect(r.darkClass).toBe(true);
    expect(r.copperToken).toBe('');
    expect(r.bodyFont).not.toMatch(/Inter|Big Shoulders/);
    expect(r.fontsLoaded.join(',')).not.toMatch(/Big Shoulders/);
    expect(errors).toEqual([]);
  });

  // Mobile LCP: a separate stylesheet costs an extra round trip before anything can paint
  // (experimental.inlineCss in next.config.js, report section 25).
  for (const path of ['/', DS, PREVIEW]) {
    test(`styles arrive inside the page, with no render-blocking stylesheet: ${path}`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      const head = html.slice(0, html.indexOf('</head>'));
      expect(head).not.toMatch(/<link[^>]+rel="stylesheet"/);
      expect(head).toMatch(/<style[^>]*>[^<]{1000,}/);
    });
  }

  test('live homepage controls look the same as before remediation', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    // networkidle doesn't mean the app has rendered (second re-review: WebKit on Linux read 0 controls).
    await expect(page.locator('#contact form')).toBeVisible();
    const styles = await readControlStyles(page);
    if (process.env.UPDATE_CONTROL_BASELINE === '1') {
      writeFileSync(CONTROL_BASELINE, JSON.stringify(styles, null, 2) + '\n');
      test.skip(true, 'baseline rewritten');
    }
    const baseline: ControlStyle[] = JSON.parse(readFileSync(CONTROL_BASELINE, 'utf8'));
    expect(styles.map((s) => `${s.tag} ${s.label}`)).toEqual(baseline.map((s) => `${s.tag} ${s.label}`));
    styles.forEach((s, i) => expectControlStyleClose(s, baseline[i]));
  });

  // Second re-review: the shader's other failure paths get permanent coverage too. Each runs a real
  // failure inside a working WebGL2 context; browsers without WebGL2 are covered by the test below.
  const shaderFailures = {
    'shader compile failure': () => {
      const original = WebGL2RenderingContext.prototype.shaderSource;
      WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
        return original.call(this, shader, `${source}\n#error forced test failure\n`);
      };
    },
    'program link failure': () => {
      const original = WebGL2RenderingContext.prototype.getProgramParameter;
      WebGL2RenderingContext.prototype.getProgramParameter = function (program, pname) {
        return pname === this.LINK_STATUS ? false : original.call(this, program, pname);
      };
    },
    'context lost while rendering': null,
  } as const;
  for (const [scenario, inject] of Object.entries(shaderFailures)) {
    test(`live homepage falls back to the static background on ${scenario}`, async ({ page }) => {
      if (inject) await page.addInitScript(inject);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/', { waitUntil: 'networkidle' });
      test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL2 in this browser build');
      if (!inject) {
        // The shader must be running first, then the context is taken away.
        await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('#hero canvas')!).display)).toBe('block');
        await page.evaluate(() => {
          const gl = document.querySelector<HTMLCanvasElement>('#hero canvas')!.getContext('webgl2')!;
          gl.getExtension('WEBGL_lose_context')!.loseContext();
        });
      }
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#contact form')).toBeVisible();
      await expect
        .poll(() =>
          page.evaluate(() => {
            const canvas = document.querySelector('#hero canvas')!;
            return { canvas: getComputedStyle(canvas).display, gradient: getComputedStyle(canvas.nextElementSibling!).display };
          }),
        )
        .toEqual({ canvas: 'none', gradient: 'block' });
      expect(errors).toEqual([]);
    });
  }

  test('live homepage still renders when WebGL is unavailable (Codex re-review P1)', async ({ page }) => {
    // Same effect as WebGL disabled or a blocklisted GPU, in every browser engine.
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/^(webgl2?|experimental-webgl)$/.test(type)) return null;
        return (original as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
      } as typeof original;
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#contact form')).toBeVisible();
    const bg = await page.evaluate(() => {
      const canvas = document.querySelector('#hero canvas')!;
      return { canvas: getComputedStyle(canvas).display, gradient: getComputedStyle(canvas.nextElementSibling!).display };
    });
    expect(bg).toEqual({ canvas: 'none', gradient: 'block' });
    expect(errors).toEqual([]);
  });

  for (const forced of [false, true]) {
    test(`live homepage form controls keep a visible focus outline${forced ? ' in forced colours' : ''}`, async ({ page, browserName }) => {
      test.skip(forced && browserName !== 'chromium', 'forced-colors emulation is Chromium-only in Playwright');
      if (forced) await page.emulateMedia({ forcedColors: 'active' });
      await page.goto('/', { waitUntil: 'networkidle' });
      const field = page.locator('main input').first();
      await field.scrollIntoViewIfNeeded();
      await field.focus();
      await page.keyboard.press('Tab'); // next control, reached by keyboard
      await page.keyboard.press('Shift+Tab'); // back to the field
      await page.waitForTimeout(220);
      const s = await field.evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) }));
      expect(s.style).not.toBe('none');
      expect(s.width).toBeGreaterThanOrEqual(forced ? 1 : 2);
    });
  }

  for (const path of [DS, PREVIEW, ...CASE_STUDIES]) {
    test(`preview route is served but not indexed when the flag is on: ${path}`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    });
  }
});

test.describe('production build without the preview flag @flag-off', () => {
  test('preview routes return 404 and the homepage still works', async ({ request }) => {
    for (const path of [DS, PREVIEW, ...CASE_STUDIES]) expect((await request.get(path)).status(), path).toBe(404);
    const home = await request.get('/');
    expect(home.status()).toBe(200);
    expect(await home.text()).not.toMatch(/Portfolio 2\.0 design system|Driven by/);
  });
});
