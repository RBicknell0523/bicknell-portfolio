# Phase 02 remediation evidence

Supports `docs/portfolio-2/phase-02-remediation-report.md`. Everything here can be regenerated from the repository.

| File | What it is | How to regenerate |
|---|---|---|
| `test-matrix.md` | Final Playwright run, per spec and browser (300 passed, 8 skipped, 0 failed, plus 3 flag-off) | `npm run test:e2e` (see `tests/README.md`) |
| `contrast-static.txt` | All 46 token contrast checks, both themes, no-JS fallback parity | `npm run check:contrast` |
| `audit-after.json` | `npm audit` totals and affected packages, full tree and production only, after R11 | `npm audit --json` and `npm audit --omit=dev --json` |
| `lighthouse/summary.md` / `summary.json` | Lighthouse 12.8.2 medians of 5 runs, every run's scores | Build with `ENABLE_DESIGN_PREVIEW=1`, `npx next start -p 3200`, then `node scripts/lighthouse-median.mjs` with `CHROME_PATH` set |
| `lighthouse/*-mobile.json`, `*-desktop.json` | Full report of the run closest to the median, per page and preset | Same |
| `screenshots/` | 390 and 1440 px in both themes, focused copper controls, forced colours, unchanged live homepage | Same server, then `node scripts/evidence-screenshots.mjs` |

Lab data only. No field data exists for the new design yet.
