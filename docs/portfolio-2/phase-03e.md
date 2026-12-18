# Portfolio 2.0, Phase 03E: development philosophy

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#philosophy`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording, unchanged | `src/content/philosophy.ts` |
| Section | `src/components/site/Philosophy.tsx` |
| Path drawn one segment at a time | `src/styles/motion.css` (`data-trace-line`) |
| Tests | `tests/site/philosophy.spec.ts` |

- Five numbered steps joined by the copper path from Concept C. It runs across from 1024px and down below that.
- The section sits between About and Contact.

## Results (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix | 573 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun |

## Open items

| Item | Revisit when |
|---|---|
| Not in the navigation menu, because the approved menu doesn't list it | Robert reviews this section |
