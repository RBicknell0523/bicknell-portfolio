import { defineConfig, devices } from '@playwright/test';

/*
  Browser regression suite (Phase 02 remediation).
  Runs against a production build served by `next start`. Use `npm run test:e2e`, which builds
  with ENABLE_DESIGN_PREVIEW=1, runs the suite, then rebuilds without the flag and runs the
  @flag-off checks (the site works without the flag). See tests/README.md.
*/
const PORT = Number(process.env.E2E_PORT ?? 3100);
// Firefox cannot start from a Windows path containing an apostrophe (side-by-side manifest
// lookup fails), so a copy outside the user profile can be named here. See tests/README.md.
const firefoxPath = process.env.PW_FIREFOX_EXECUTABLE || undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  timeout: 45_000,
  expect: { timeout: 7_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  // Node-only unit tests and HTTP API tests run once, in the chromium project.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], launchOptions: { executablePath: firefoxPath } }, testIgnore: /(unit|api)\// },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /(unit|api)\// },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
