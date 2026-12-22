# Lighthouse lab results (median of 5 runs)

Server: `next start` production build at http://127.0.0.1:3200. Lab data only, not field data. `mobile` and `desktop` use simulated throttling; `mobile-applied` really slows the load.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |
|---|---|---|---|---|---|---|---|---|---|
| `/design-system` | mobile | 77 | 100 | 100 | 50 | 3.22 s | 0.000 | 650 ms | 75, 79, 77, 73, 77 |
| `/design-system` | mobile-applied | 96 | 100 | 100 | 50 | 1.44 s | 0.000 | 203 ms | 96, 93, 96, 98, 97 |
| `/design-system` | desktop | 98 | 100 | 100 | 50 | 0.66 s | 0.000 | 130 ms | 98, 96, 99, 89, 99 |
| `/` | mobile | 82 | 91 | 100 | 100 | 3.60 s | 0.000 | 360 ms | 75, 83, 87, 82, 75 |
| `/` | mobile-applied | 98 | 91 | 100 | 100 | 1.86 s | 0.000 | 117 ms | 98, 98, 98, 98, 98 |
| `/` | desktop | 85 | 91 | 100 | 100 | 0.85 s | 0.000 | 334 ms | 80, 85, 81, 87, 87 |

- `/design-system` mobile, audits below 0.9 in the median run: largest-contentful-paint, total-blocking-time, is-crawlable, meta-description
- `/design-system` mobile-applied, audits below 0.9 in the median run: total-blocking-time, is-crawlable, meta-description
- `/design-system` desktop, audits below 0.9 in the median run: is-crawlable, meta-description
- `/` mobile, audits below 0.9 in the median run: largest-contentful-paint, total-blocking-time, color-contrast, heading-order, target-size
- `/` mobile-applied, audits below 0.9 in the median run: color-contrast, heading-order, target-size
- `/` desktop, audits below 0.9 in the median run: total-blocking-time, color-contrast, heading-order, target-size
