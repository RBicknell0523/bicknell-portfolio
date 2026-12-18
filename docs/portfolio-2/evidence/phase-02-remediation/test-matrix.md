# Phase 02 remediation: full test matrix

Final run on the final commit, 2026-12-17. Command: `npm run test:e2e` (production builds; step 1 with `ENABLE_DESIGN_PREVIEW=1`, step 2 without).

| Spec | Chromium | Firefox | WebKit |
|---|---|---|---|
| `api/contact-route` | 8 pass | — | — |
| `design-system/accessibility` | 19 pass | 18 pass, 1 skip | 18 pass, 1 skip |
| `design-system/contrast` | 2 pass | 2 pass | 2 pass |
| `design-system/motion` | 11 pass | 11 pass | 11 pass |
| `design-system/production-isolation` | 6 pass | 5 pass, 1 skip | 5 pass, 1 skip |
| `design-system/progressive-enhancement` | 16 pass | 16 pass | 16 pass |
| `design-system/responsive` | 23 pass | 21 pass, 2 skip | 21 pass, 2 skip |
| `design-system/theme` | 13 pass | 13 pass | 13 pass |
| `unit/contact` | 33 pass | — | — |

**Totals:** 303 passed, 8 skipped, 0 failed, 0 flaky.

Summary lines from the run:
- `8 skipped`
- `300 passed (1.5m)`
- `3 passed (2.7s)`

**Skipped by design** (forced-colours emulation and the layout-shift API are Chromium-only):
- firefox: design-system/accessibility › accessibility › focus stays visible in forced-colors mode
- firefox: design-system/production-isolation › production isolation › live homepage form controls keep a visible focus outline in forced colours
- firefox: design-system/responsive › responsive layout › late fonts (2.5s) keep CLS under 0.1 (390px)
- firefox: design-system/responsive › responsive layout › late fonts (2.5s) keep CLS under 0.1 (1440px)
- webkit: design-system/accessibility › accessibility › focus stays visible in forced-colors mode
- webkit: design-system/production-isolation › production isolation › live homepage form controls keep a visible focus outline in forced colours
- webkit: design-system/responsive › responsive layout › late fonts (2.5s) keep CLS under 0.1 (390px)
- webkit: design-system/responsive › responsive layout › late fonts (2.5s) keep CLS under 0.1 (1440px)
