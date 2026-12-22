# Lighthouse lab results (median of 5 runs)

Server: `next start` production build at http://127.0.0.1:3200. Lab data only, not field data. `mobile` and `desktop` use simulated throttling; `mobile-applied` really slows the load.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |
|---|---|---|---|---|---|---|---|---|---|
| `/design-system` | mobile | 69 | 100 | 100 | 50 | 3.22 s | 0.000 | 1203 ms | 69, 73, 69, 65, 71 |
| `/design-system` | mobile-applied | 96 | 100 | 100 | 50 | 2.25 s | 0.000 | 75 ms | 95, 96, 96, 96, 95 |
| `/` | mobile | 73 | 91 | 100 | 100 | 3.45 s | 0.000 | 758 ms | 76, 71, 70, 76, 73 |
| `/` | mobile-applied | 93 | 91 | 100 | 100 | 2.54 s | 0.000 | 74 ms | 94, 94, 92, 92, 93 |

- `/design-system` mobile, audits below 0.9 in the median run: largest-contentful-paint, total-blocking-time, is-crawlable, meta-description
- `/design-system` mobile-applied, audits below 0.9 in the median run: first-contentful-paint, is-crawlable, meta-description
- `/` mobile, audits below 0.9 in the median run: largest-contentful-paint, total-blocking-time, color-contrast, heading-order, target-size
- `/` mobile-applied, audits below 0.9 in the median run: first-contentful-paint, largest-contentful-paint, color-contrast, heading-order, target-size
