# Lighthouse lab results (median of 5 runs)

Server: `next start` production build at http://127.0.0.1:3100. Lab data only, not field data. `mobile` and `desktop` use simulated throttling; `mobile-applied` really slows the load.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |
|---|---|---|---|---|---|---|---|---|---|
| `/preview` | mobile | 68 | 100 | 100 | 60 | 2.91 s | 0.000 | 1671 ms | 68, 66, 69, 67, 68 |
| `/preview` | mobile-applied | 100 | 100 | 100 | 60 | 1.31 s | 0.009 | 22 ms | 100, 100, 100, 100, 100 |
| `/preview` | desktop | 81 | 100 | 100 | 60 | 0.66 s | 0.000 | 425 ms | 81, 82, 81, 81, 81 |

- `/preview` mobile, audits below 0.9 in the median run: largest-contentful-paint, total-blocking-time, is-crawlable
- `/preview` mobile-applied, audits below 0.9 in the median run: is-crawlable
- `/preview` desktop, audits below 0.9 in the median run: total-blocking-time, is-crawlable
