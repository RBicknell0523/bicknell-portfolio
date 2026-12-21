# Tests

Playwright (`@playwright/test` 1.66.1) runs everything: browser specs, HTTP API checks and Node-only unit tests.
None of the tests send email.

## Commands

| Command | What it does |
|---|---|
| `npm run test:e2e` | Full run: builds **with** `ENABLE_DESIGN_PREVIEW=1` and runs every spec in Chromium, Firefox and WebKit, then rebuilds **without** the flag and runs the `@flag-off` checks (the site works without the flag; only `/design-system` must 404) |
| `npm run test:e2e -- --no-build` | Same, reusing the current `.next` build (both steps then use that one build, so the `@flag-off` step only passes against a flag-off build) |
| `npm run test:unit` | Contact validation unit tests (Node only, about 3 s) |
| `npm run lint` | ESLint plus the static token contrast check |
| `npm run check:contrast` | Only the static contrast check (`scripts/check-contrast.mjs`) |
| `npx playwright test tests/design-system/motion.spec.ts --project=webkit` | One spec in one browser (needs a build first) |

The web server is `next start` on port 3100 (override with `E2E_PORT`). It reuses a server that's already running there, so stop any stale server on that port first.

## Layout

| Folder | Runs in | Covers |
|---|---|---|
| `tests/design-system/` | Chromium, Firefox, WebKit | Theme, motion, progressive enhancement (no JS, failed or late hydration, blocked storage), accessibility (axe, focus outlines, forced colours, zoom), rendered contrast, responsive grid and CLS, isolation of the live homepage |
| `tests/site/` | Chromium, Firefox, WebKit | The new homepage on `/preview`: navigation, phone menu, hero, copper ribbons and their fallbacks, the case studies, and the travel between pages |
| `tests/api/` | Chromium project only | `/api/contact` over HTTP, **invalid payloads only** (a valid payload would send real mail) |
| `tests/unit/` | Chromium project only (Node) | `src/lib/contact.ts` with a fake sender and Nodemailer `jsonTransport` (no network) |
| `tests/helpers.ts` | | Shared widths, storage blocking, hydration failure, colour maths |

`tests/design-system/release-routes.spec.ts` checks the site's addresses since the redesign replaced the old site (Phase 8E): the pages, the old `/preview` redirects, the 404 page, and `/design-system`, which still needs the flag.

Results must not depend on the Node version. After changing `src/lib/contact.ts`, run `npm run test:unit` on the oldest and newest Node 24 available: built-in URL parsing changed between 24.14 and 24.22.

## Browsers

Installed with `npx playwright install chromium firefox webkit`:
- Chromium build 1260
- Firefox 162.0.1 (build 1589)
- WebKit 27.2 (build 2413)

### Firefox on this Windows machine

Firefox can't start from a path that contains an apostrophe (the profile folder is `Robert's PC`). Windows reports a side-by-side error for `mozglue`. Workaround:

1. Copy `%LOCALAPPDATA%\ms-playwright\firefox-1589` to `C:\Users\Public\playwright-browsers\firefox-1589`.
2. Point Playwright at it before running:

```powershell
$env:PW_FIREFOX_EXECUTABLE = 'C:/Users/Public/playwright-browsers/firefox-1589/firefox/firefox.exe'
```

When the variable isn't set (CI, other machines), Playwright uses its normal Firefox.

Full Chromium has the same problem outside Playwright's headless shell, which matters for Lighthouse. Copy `chromium-1260` the same way and set `CHROME_PATH=C:/Users/Public/playwright-browsers/chromium-1260/chrome-win64/chrome.exe` before running `scripts/lighthouse-median.mjs`.
Revisit the workaround when Playwright's Firefox build changes: copy the new build and update the path.
