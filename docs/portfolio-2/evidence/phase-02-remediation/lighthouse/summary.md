# Lighthouse lab results (median of 5 runs)

Server: `next start` production build at http://127.0.0.1:3200. Lab data only (simulated throttling); not field data.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |
|---|---|---|---|---|---|---|---|---|---|
| `/design-system` | mobile | 91 | 100 | 100 | 50 | 3.21 s | 0.000 | 172 ms | 91, 91, 90, 93, 93 |
| `/design-system` | desktop | 100 | 100 | 100 | 50 | 0.62 s | 0.000 | 20 ms | 100, 100, 100, 100, 100 |
| `/` | mobile | 91 | 91 | 100 | 100 | 3.44 s | 0.000 | 0 ms | 93, 91, 91, 91, 91 |
| `/` | desktop | 92 | 91 | 100 | 100 | 0.77 s | 0.000 | 223 ms | 89, 92, 93, 91, 93 |

- `/design-system` mobile, audits below 0.9 in the median run: largest-contentful-paint, is-crawlable, meta-description
- `/design-system` desktop, audits below 0.9 in the median run: is-crawlable, meta-description
- `/` mobile, audits below 0.9 in the median run: largest-contentful-paint, color-contrast, heading-order, target-size
- `/` desktop, audits below 0.9 in the median run: total-blocking-time, color-contrast, heading-order, target-size
