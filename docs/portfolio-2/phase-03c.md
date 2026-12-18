# Portfolio 2.0, Phase 03C: About

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#about`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording, unchanged | `src/content/about.ts` |
| Section | `src/components/site/About.tsx` |
| Portrait treatment: black and white with a copper wash | `src/styles/site.css` |
| Tests | `tests/site/about.spec.ts` |

- The portrait is the photo already on the live site. The live site is unchanged.
- Concept D also showed service figures and GitHub and LinkedIn links here. They are left out because the approved About wording doesn't include them.

## Results (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix | 540 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun. The portrait loads only when scrolled to |

## Open items

| Item | Revisit when |
|---|---|
| Service figures (500+ trained, $500K+ managed) | The experience section is built |
| GitHub and LinkedIn links | The contact section is built |
| Robert is a current instructor, but the ERA Solutions wording ends August 2026 | Before the experience section is built |
