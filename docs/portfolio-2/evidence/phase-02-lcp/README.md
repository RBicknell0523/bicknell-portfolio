# Mobile LCP evidence (2026-12-18)

Explained in section 25 of `../../phase-02-remediation-report.md`.

| File | What it is |
|---|---|
| `before/`, `after/` | `scripts/lighthouse-median.mjs` summaries, 5 runs each |
| `network-model.mjs` | Slow 4G with TCP slow start, HTTP/2 and Brotli, in front of `next start` on port 3200 |
| `blocking-time.mjs` | Alternating loads of two builds on ports 3201 (separate CSS) and 3202 (inlined) |

**Use only the LCP figures from `before/` and `after/`.** Another program was using about 3 CPU cores during those runs, which inflated TBT and lowered the Perf scores in both. `blocking-time.mjs` replaces the TBT comparison.

`network-model.mjs` needs a throwaway certificate (`k.pem`, `c.pem`) in the folder given as its first argument. Don't commit one:

```
openssl req -x509 -newkey rsa:2048 -nodes -keyout k.pem -out c.pem -days 2 -subj /CN=localhost
node docs/portfolio-2/evidence/phase-02-lcp/network-model.mjs <folder> <label> 9
```
