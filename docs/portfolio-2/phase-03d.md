# Portfolio 2.0, Phase 03D: capabilities

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#capabilities`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording, plus the diagram's labels | `src/content/capabilities.ts` |
| Section | `src/components/site/Capabilities.tsx`, `CapabilityExplorer.tsx` |
| Line-drawing reveal (`trace`) | `src/components/motion/Reveal.tsx`, `src/styles/motion.css` |
| Tests | `tests/site/capabilities.spec.ts` |

- From 1024px, selecting an area highlights its parts of the diagram, and a line of text names them.
- Below 1024px the diagram sits under the list, so a selection would happen out of sight. The areas are plain headings there.

## Changes from Concept D

- The diagram runs downwards instead of across. The wide version shrank to about 7px text on phones.
- The diagram's deploy line now ends at the interface. In the concept it ended in empty space.
- The contour lines are still, and sit in the bottom right corner, clear of the text.

## Results (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix | 555 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun |

## Open items

| Item | Revisit when |
|---|---|
| The diagram's labels, hint and note are new words, not part of the approved copy | Robert reviews this section |
| Moving contour lines that react to the pointer (Concept D) | Phase 05, with the shared WebGL helper, after the Lighthouse target is met |
