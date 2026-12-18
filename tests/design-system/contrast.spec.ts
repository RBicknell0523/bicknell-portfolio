import { expect, test, type Locator, type Page } from '@playwright/test';
import { DS, seedStorage, THEMES } from '../helpers';

/*
  F03: rendered contrast of the copper button label against every pixel behind it,
  measured at rest, through the real hover transition, on focus, active and hover+focus.
  The label is made transparent for the capture so only the fill is sampled.
*/
async function worstContrast(page: Page, button: Locator) {
  const label = await button.evaluate((b) => {
    const r = document.createRange();
    r.selectNodeContents(b);
    const t = r.getBoundingClientRect();
    const bb = b.getBoundingClientRect();
    return { color: getComputedStyle(b).color, x: t.x - bb.x, y: t.y - bb.y, w: t.width, h: t.height };
  });
  // text-fill-color hides the glyphs instantly; `color` would fade through transition-colors.
  await button.evaluate((b) => b.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'));
  const png = (await button.screenshot({ animations: 'allow', caret: 'hide' })).toString('base64');
  await button.evaluate((b) => b.style.removeProperty('-webkit-text-fill-color'));
  return page.evaluate(
    async ({ png, label }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const scale = img.width / (document.querySelector('[data-sample]') as HTMLElement).getBoundingClientRect().width;
      const d = g.getImageData(Math.round(label.x * scale), Math.round(label.y * scale), Math.max(1, Math.round(label.w * scale)), Math.max(1, Math.round(label.h * scale))).data;
      const lum = (r: number, gg: number, b: number) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
      };
      const [fr, fg, fb] = (label.color.match(/[\d.]+/g) ?? []).map(Number);
      const lf = lum(fr, fg, fb);
      let worst = 99;
      for (let i = 0; i < d.length; i += 4) {
        const l = lum(d[i], d[i + 1], d[i + 2]);
        worst = Math.min(worst, (Math.max(l, lf) + 0.05) / (Math.min(l, lf) + 0.05));
      }
      return worst;
    },
    { png, label },
  );
}

test.describe('copper button contrast', () => {
  for (const theme of THEMES) {
    test(`label stays at or above 4.5:1 in every state (${theme})`, async ({ page }) => {
      await seedStorage(page, 'localStorage', 'theme', theme);
      await page.goto(DS);
      const button = page.locator('#controls').getByRole('button', { name: 'Copper' });
      // Centre it: scrolling only "into view" can park it under the sticky header.
      await button.evaluate((b) => b.scrollIntoView({ block: 'center' }));
      await button.evaluate((b) => b.setAttribute('data-sample', ''));
      await page.waitForTimeout(400);
      const results: Record<string, number> = {};

      results.rest = await worstContrast(page, button);

      // Real hover: the 700ms background-position slide must actually run (Codex re-review:
      // a utility transition once overrode it and the fill jumped). Then sample its frames.
      await button.hover();
      await page.waitForTimeout(60);
      const motion = await button.evaluate((b) => ({
        position: getComputedStyle(b).backgroundPosition,
        // Engines report the longhand (background-position-x).
        running: b.getAnimations().some((a) => /^background-position/.test((a as CSSTransition).transitionProperty ?? '')),
      }));
      expect(motion.running, 'background-position transition is running').toBe(true);
      expect(motion.position, 'mid-slide, not jumped to the end').not.toMatch(/^10% /);
      for (const t of [60, 180, 300, 450, 650, 900]) {
        await page.waitForTimeout(t === 60 ? 60 : 120);
        results[`hover ${t}ms`] = await worstContrast(page, button);
      }
      await page.mouse.move(0, 0);
      await page.waitForTimeout(900);

      await button.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab'); // keyboard focus, so :focus-visible applies
      results.focus = await worstContrast(page, button);

      await button.hover();
      await page.waitForTimeout(900);
      results['hover+focus'] = await worstContrast(page, button);

      await page.mouse.down();
      results.active = await worstContrast(page, button);
      await page.mouse.up();

      for (const [state, ratio] of Object.entries(results)) expect.soft(ratio, `${theme} ${state}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
      test.info().annotations.push({ type: 'contrast', description: JSON.stringify(Object.fromEntries(Object.entries(results).map(([k, v]) => [k, +v.toFixed(2)]))) });
    });
  }
});
