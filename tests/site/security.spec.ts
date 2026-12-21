import { expect, test } from '@playwright/test';
import { PREVIEW } from '../helpers';

// Phase 07: security headers, and a content policy that nothing on the site trips (report-only for now, next.config.js).
test('security headers are set', async ({ request }) => {
  const headers = (await request.get(PREVIEW)).headers();
  expect(headers['content-security-policy-report-only']).toContain("worker-src 'self' blob:");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
});

for (const path of [PREVIEW, `${PREVIEW}/work/dark-horde`]) {
  test(`nothing on ${path} trips the content policy`, async ({ page }) => {
    const reports: string[] = [];
    await page.exposeFunction('cspSeen', (text: string) => reports.push(text));
    await page.addInitScript(() =>
      document.addEventListener('securitypolicyviolation', (e) =>
        (window as unknown as { cspSeen: (t: string) => void }).cspSeen(`${e.effectiveDirective} ${e.blockedURI}`),
      ),
    );
    await page.goto(path);
    await page.waitForTimeout(2500); // the copper worker has started by then
    expect(reports).toEqual([]);
  });
}

test('the report address answers and ignores junk', async ({ request }) => {
  expect((await request.post('/api/csp-report', { data: 'junk' })).status()).toBe(204);
});
