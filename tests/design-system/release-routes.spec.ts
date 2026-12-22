import { expect, test } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { caseStudyPath, HOME } from '../../src/content/site';
import { DS } from '../helpers';

/*
  The site's addresses since the redesign replaced the old site at the root (Phase 8E).
  Plain requests, so one browser is enough; the 404 page is also checked in a page.
*/
test.skip(({ browserName }) => browserName !== 'chromium', 'Reads responses only, so one run is enough');

const PAGES = [HOME, ...projects.map(({ id }) => caseStudyPath(id))];

test.describe('release routes', () => {
  // Mobile LCP: a separate stylesheet costs an extra round trip before anything can paint (experimental.inlineCss).
  for (const path of [...PAGES, DS]) {
    test(`styles arrive inside the page, with no render-blocking stylesheet: ${path}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      const head = html.slice(0, html.indexOf('</head>'));
      expect(head).not.toMatch(/<link[^>]+rel="stylesheet"/);
      expect(head).toMatch(/<style[^>]*>[^<]{1000,}/);
    });
  }

  // Codex audit P3-01: the header and footer both draw the logo, and each copy must point at its own gradients and clip.
  test('no id is used twice on any page, and every logo reference points inside its own logo', async ({ page }) => {
    for (const path of [...PAGES, '/no-such-page']) {
      await page.goto(path);
      const { duplicates, foreign } = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
        const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
        const foreign = [...document.querySelectorAll('svg')].flatMap((svg) =>
          [...svg.querySelectorAll('[fill], [clip-path]')]
            .flatMap((el) => [el.getAttribute('fill'), el.getAttribute('clip-path')])
            .flatMap((value) => value?.match(/^url\(#(.+)\)$/)?.[1] ?? [])
            .filter((id) => !svg.querySelector(`[id="${id}"]`)),
        );
        return { duplicates, foreign };
      });
      expect(duplicates, path).toEqual([]);
      expect(foreign, path).toEqual([]);
    }
  });

  test('addresses shared during the preview lead to the same page at its new address', async ({ request }) => {
    const moves = [['/preview', HOME], ...projects.map(({ id }) => [`/preview/work/${id}`, caseStudyPath(id)])];
    for (const [from, to] of moves) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(response.headers().location, from).toBe(to);
    }
  });

  test('an unknown address shows the site’s own 404 page, with a way home', async ({ page }) => {
    for (const path of ['/no-such-page', '/work/no-such-project', '/error']) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('main').getByRole('link', { name: 'Go to the homepage' })).toHaveAttribute('href', HOME);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    }
  });

  test('the design system page is served but never indexed when the flag is on', async ({ page }) => {
    expect((await page.goto(DS))?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('production build without the preview flag @flag-off', () => {
  test('every page works, and only the design system page is a 404', async ({ request }) => {
    for (const path of PAGES) expect((await request.get(path)).status(), path).toBe(200);
    expect((await request.get(DS)).status()).toBe(404);
  });
});
