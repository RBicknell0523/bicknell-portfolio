import { expect, test } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { caseStudyPath, HOME_PATH, site } from '../../src/content/site';

/* What search engines and link previews read (Phase 08). Plain requests: no browser differences to check. */
test.skip(({ browserName }) => browserName !== 'chromium', 'Reads the HTML only, so one run is enough');

const pages = [
  { path: HOME_PATH || '/', title: site.title, picture: 'home' },
  ...projects.map(({ id, title }) => ({ path: caseStudyPath(id), title: `${title} | ${site.name}`, picture: id })),
];

for (const { path, title, picture } of pages) {
  test(`${path}: title, own address and link preview`, async ({ page, request }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).getAttribute('content');
    const address = path === '/' ? site.url : `${site.url}${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', address);
    expect(await meta('og:url')).toBe(address);
    expect(await meta('og:title')).toBe(title);
    expect(await meta('og:image')).toBe(`${site.url}/images/share/${picture}.jpg`);
    expect(await meta('twitter:card')).toBe('summary_large_image');
    expect((await meta('description'))?.length).toBeGreaterThan(50);
    expect((await request.get(`/images/share/${picture}.jpg`)).headers()['content-type']).toBe('image/jpeg');
    // Hidden until release, open to search engines after it.
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(HOME_PATH ? 1 : 0);
  });
}

test('sitemap and robots name the real site, and never a hidden page', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address);
  expect(listed).toEqual([site.url, ...(HOME_PATH ? [] : projects.map(({ id }) => `${site.url}${caseStudyPath(id)}`))]);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`);
});
