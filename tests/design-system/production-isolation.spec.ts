import { expect, test } from '@playwright/test';
import { DS } from '../helpers';

/*
  The live homepage must keep its own styles, fonts and behaviour while Phase 02 lives on the
  preview route, and shared ui/ changes must not alter its controls (except focus styling).
*/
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

  test('live homepage controls look the same as before remediation', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const styles = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main button, main input, main textarea, main a[class*="inline-flex"]')].map((el) => {
        const cs = getComputedStyle(el);
        return [el.tagName, (el.getAttribute('aria-label') ?? el.textContent ?? el.getAttribute('name') ?? '').trim().slice(0, 24), cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth, cs.borderRadius, cs.fontSize, cs.fontWeight, cs.paddingTop, cs.paddingLeft, cs.height].join(' | ');
      }),
    );
    expect(styles.join('\n') + '\n').toMatchSnapshot('homepage-controls.txt');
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

  test('design-system route is served when the preview flag is on', async ({ page }) => {
    const res = await page.goto(DS);
    expect(res?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('production build without the preview flag @flag-off', () => {
  test('design-system returns 404 and the homepage still works', async ({ request }) => {
    expect((await request.get(DS)).status()).toBe(404);
    const home = await request.get('/');
    expect(home.status()).toBe(200);
    expect(await home.text()).not.toContain('Portfolio 2.0 design system');
  });
});
