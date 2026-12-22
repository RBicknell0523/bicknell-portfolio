# Lighthouse lab results (median of 3 runs)

Lighthouse 13.9.0, Chrome 161 headless, 2026-12-21, quiet computer (processor 3 to 9% before the runs). Server: `next start` production build at http://127.0.0.1:3100. Lab data only, not field data. `mobile` and `desktop` use simulated throttling; `mobile-applied` really slows the load.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |
|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 99 | 100 | 100 | 100 | 1.32 s | 0.000 | 25 ms | 99, 99, 99 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.34 s | 0.000 | 0 ms | 100, 100, 100 |
| `/work/liquid-mirror` | mobile | 100 | 100 | 100 | 100 | 1.58 s | 0.000 | 1 ms | 97, 100, 100 |
| `/work/liquid-mirror` | desktop | 100 | 100 | 100 | 100 | 0.27 s | 0.000 | 2 ms | 100, 100, 100 |
| `/work/era-lms` | mobile | 100 | 100 | 100 | 100 | 1.66 s | 0.000 | 0 ms | 97, 100, 100 |
| `/work/era-lms` | desktop | 100 | 100 | 100 | 100 | 0.27 s | 0.000 | 0 ms | 100, 100, 100 |
| `/work/legacy-leaders-7` | mobile | 99 | 100 | 100 | 100 | 1.88 s | 0.000 | 2 ms | 99, 98, 99 |
| `/work/legacy-leaders-7` | desktop | 100 | 100 | 100 | 100 | 0.59 s | 0.000 | 0 ms | 100, 100, 100 |
| `/work/dark-horde` | mobile | 100 | 100 | 100 | 100 | 1.73 s | 0.000 | 1 ms | 100, 100, 100 |
| `/work/dark-horde` | desktop | 100 | 100 | 100 | 100 | 0.53 s | 0.000 | 0 ms | 100, 100, 100 |
| `/work/portfolio-2` | mobile | 99 | 100 | 100 | 100 | 1.88 s | 0.000 | 1 ms | 99, 99, 99 |
| `/work/portfolio-2` | desktop | 100 | 100 | 100 | 100 | 0.57 s | 0.000 | 0 ms | 100, 100, 100 |

- `/` mobile, audits below 0.9 in the median run: none
- `/` desktop, audits below 0.9 in the median run: none
- `/work/liquid-mirror` mobile, audits below 0.9 in the median run: none
- `/work/liquid-mirror` desktop, audits below 0.9 in the median run: none
- `/work/era-lms` mobile, audits below 0.9 in the median run: none
- `/work/era-lms` desktop, audits below 0.9 in the median run: none
- `/work/legacy-leaders-7` mobile, audits below 0.9 in the median run: none
- `/work/legacy-leaders-7` desktop, audits below 0.9 in the median run: none
- `/work/dark-horde` mobile, audits below 0.9 in the median run: none
- `/work/dark-horde` desktop, audits below 0.9 in the median run: none
- `/work/portfolio-2` mobile, audits below 0.9 in the median run: none
- `/work/portfolio-2` desktop, audits below 0.9 in the median run: none
