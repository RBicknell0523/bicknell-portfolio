# Portfolio 2.0, Phase 03B: selected work

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#projects`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Wording and project facts | `src/content/projects.ts` |
| Section | `src/components/site/SelectedWork.tsx` |
| Images, 1600 by 1000 | `public/images/projects/` |
| Tests | `tests/site/selected-work.spec.ts` |

- Three featured projects: image or feature list beside a short list of facts.
- The featured projects say "Built with AI-assisted development" (approved by Robert, 2026-12-18), because their commits list Claude as co-author.
- Four earlier projects in a compact list, each with a link to its code.
- Legacy Leaders 7 and Dark Horde have private code, so neither links to a repository.

## Results (2026-12-18, Windows)

The full matrix ran before the AI credit line was added. The homepage specs passed again afterwards.

| Check | Result |
|---|---|
| Full browser matrix | 531 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun. Both images load only when scrolled to |

## Open items

| Item | Revisit when |
|---|---|
| Dark Horde has no screenshot, so its feature list is shown | Robert sends one with other players' names hidden |
| Legacy Leaders 7 may be renamed Legacy Leaders 007 | The rename goes live: update the name, image and alt text |
| "Version 2.1.0" and the "in development" statuses go out of date | Before release |
| "View the code" for Portfolio 2.0 opens the current site's code until the redesign is merged | Release |
