# Portfolio 2.0, Refinement 1

**Brief:** Robert, 2026-12-18. Keep Concept D and refine it.
**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**Pictures:** [before](evidence/refinement-1/before/) and [after](evidence/refinement-1/after/), every section at 390 and 1440 px, dark and light. `page-*` files show the whole page.

## Decisions and why

| # | Change | Why | Before | After |
|---|---|---|---|---|
| 1 | Hero headline grows to 136 px on desktop, capped by window height. Entrance unchanged | The headline was a third of the width and the ribbons outweighed it. The cap keeps both buttons on the first screen | [before](evidence/refinement-1/before/hero-1440-dark.webp) | [after](evidence/refinement-1/after/hero-1440-dark.webp) |
| 2 | Ribbons are five folded metal strips that twist, overlap, shade each other and carry sharp reflections | The old ones were blurred lines of light, so they read as glow, not metal. Same WebGL 1 shader approach, no library. Full WebGL work stays in the motion phase | [before](evidence/refinement-1/before/hero-1440-light.webp) | [after](evidence/refinement-1/after/hero-1440-light.webp) |
| 3 | Phone headline fills the column, spacing is tighter, and the ribbons close the first screen with the pause button over them | The lower third of the first screen was empty | [before](evidence/refinement-1/before/hero-390-dark.webp) | [after](evidence/refinement-1/after/hero-390-dark.webp) |
| 4 | New RB monogram: two drawn, chamfered letters. The R's leg and the copper B share one diagonal cut | The old mark was two tiny letters in a grid, unreadable at header size. The new one is drawn shapes, so it doesn't depend on a font | Header, above | Header, above |
| 5 | Projects: real close-ups, "My part" moved above the facts, three different layouts. Index table unchanged | Contributions were buried in a table, and every project had the same layout | [before](evidence/refinement-1/before/projects-1440-dark.webp) | [after](evidence/refinement-1/after/projects-1440-dark.webp) |
| 6 | Diagram has larger labels and boxes, and selected parts are filled. Each area links to projects that used it | Labels were small, and the skills had no proof beside them | [before](evidence/refinement-1/before/capabilities-1440-dark.webp) | [after](evidence/refinement-1/after/capabilities-1440-dark.webp) |
| 7 | About heading is "Discipline, carried forward." Portrait and biography unchanged. A current role strip shows ERA Solutions | Asked for in the brief. The strip reads from the same data as the experience section, so they can't disagree | [before](evidence/refinement-1/before/about-1440-light.webp) | [after](evidence/refinement-1/after/about-1440-light.webp) |
| 8 | Light theme: warm recessed surface, copper-tinted white, warm shadows, brighter copper ribbons, and one obsidian band | It was two flat tones, and its copper looked like brown smoke | [before](evidence/refinement-1/before/philosophy-1440-light.webp) | [after](evidence/refinement-1/after/philosophy-1440-light.webp) |
| 9 | Experience has a heading that follows on the left. Contact puts heading and links beside the form. Only three sections keep the ruled heading row | Five of six sections opened the same way | [before](evidence/refinement-1/before/experience-1440-light.webp) | [after](evidence/refinement-1/after/experience-1440-light.webp) |

## Checks (10)

| Check | Result |
|---|---|
| Full browser matrix (Chromium, Firefox, WebKit) | 642 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, types, contrast (now includes the new surface) | Pass |
| Lighthouse simulated mobile performance, three runs each | Before 73, 74, 74. After 75, 75, 75. Target 90 |
| Lighthouse accessibility | 100 before and after |

No new dependencies. Reduced motion still shows one still frame.

## Where the new pictures and words come from

- Legacy Leaders 7 close-ups: the public site, 2026-12-18. Robert's commits credit them with the story and process sections.
- Portfolio 2.0 pictures: this build.
- "Where I used it" lines: each project's code and commit history. They are new wording.

## Open items

| Item | Revisit when |
|---|---|
| Dark Horde still has no picture. None exists in its repository, and one was not made up | Robert sends a screenshot with other players' names hidden |
| Backend & Databases has no database example. No featured project is confirmed to use MySQL or MongoDB | Robert names a real project |
| "Where I used it" lines, "My part", captions, "See my experience" and the role labels are new or moved wording | Robert reviews this round |
| Portfolio 2.0 pictures show this version of the design | After the last visual change, before release |
| The browser tab icon (`src/app/icon.png`) still has the old design because the live site uses it | Release |
| Performance target of 90 | Speed work, near the end (Robert's decision) |
