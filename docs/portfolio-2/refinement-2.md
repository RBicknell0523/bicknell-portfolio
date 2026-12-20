# Portfolio 2.0, Refinement 2

**Brief:** the second-pass design review, 2026-12-18. Concept D is approved; refine, don't reinvent.
**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**Pictures:** before is [refinement 1](evidence/refinement-1/after/), after is [here](evidence/refinement-2/after/). Every section and case study at 390 and 1440 px, dark and light. `page-*` files show the whole homepage, `case-*` files the case studies.

Unchanged: colors, type, monogram, ribbons, hero layout, About, and all approved wording.

## Decisions and why

| # | Change | Why | Before | After |
|---|---|---|---|---|
| 1 | Hero keyword: the old word leaves (280 ms), then the next arrives (440 ms). Words never fade | Ghosting was real: mid-swap, two half-faded words overlapped. On phones the copper fill also stopped half a pixel below the letter tops in Chromium | Two words at once | [frames](evidence/refinement-2/keyword-swap.png) |
| 2 | Projects show a picture, a short description, "My part" and a "Read the case study" button. On phones the picture comes first | Contributions and links were buried under tools, process and status | [before](evidence/refinement-1/after/projects-390-dark.webp) | [after](evidence/refinement-2/after/projects-390-dark.webp) |
| 3 | Five case study pages hold the details: type, tools, process, status, decisions or features, more pictures | The homepage stays short, and the proof is one click away | None | [after](evidence/refinement-2/after/case-liquid-mirror-1440-dark.webp) |
| 4 | New lineup. Large: Liquid Mirror, ERA Solutions LMS, Legacy Leaders 7. Cards: Dark Horde, Portfolio 2.0 | `project-plan.md` | [before](evidence/refinement-1/after/projects-1440-light.webp) | [after](evidence/refinement-2/after/projects-1440-light.webp) |
| 5 | Capabilities on phones: the diagram comes first, with four area buttons directly above it | It was below the whole list and did nothing on phones | [before](evidence/refinement-1/after/capabilities-390-light.webp) | [after](evidence/refinement-2/after/capabilities-390-light.webp) |
| 6 | Capabilities on desktop: each row says "Show in diagram", and the list and diagram start on the same line | Nothing showed that rows could be selected, and the two columns didn't line up | [before](evidence/refinement-1/after/capabilities-1440-dark.webp) | [after](evidence/refinement-2/after/capabilities-1440-dark.webp) |
| 7 | Experience on phones: the two figures sit side by side, with less space between roles. Same facts | Stacked figures pushed the responsibilities off the screen | [before](evidence/refinement-1/after/experience-390-dark.webp) | [after](evidence/refinement-2/after/experience-390-dark.webp) |
| 8 | AI-assisted development is said once for the work section, and under "Built with" in each case study (moved there 2026-12-19, at Robert's request) | It was repeated on every project | Three times | Once |
| 9 | Each philosophy step has one real example from a project | The approved text is general. The examples are Robert's own work | [before](evidence/refinement-1/after/philosophy-1440-dark.webp) | [after](evidence/refinement-2/after/philosophy-1440-dark.webp) |
| 10 | Section reveals are shorter and smaller (600 ms, 4% zoom). Case studies have no scroll effects | The hero carries the drama. Everything else helps reading | 700 to 1000 ms, 12% zoom | 600 ms, 4% zoom |

## Checks

| Check | Result |
|---|---|
| Keyword clipping: 4 words, 6 widths (320 to 1920), 3 browsers | 0.00% in all 72 |
| Keyword overlap, sampled every frame for 7 seconds | Never more than one word. Now an automated test |
| Full browser matrix (Chromium, Firefox, WebKit) | 711 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404, case studies included | 3 passed |
| Lint, types, contrast | Pass |
| Lighthouse simulated mobile performance, three runs | 75, 74, 73 (refinement 1: 75, 75, 75). Liquid Mirror case study, one run: 75. Target 90 |
| Lighthouse accessibility | 100 on both |

No new dependencies.

## Where the facts and pictures come from

| Project | Source, 2026-12-18 |
|---|---|
| Liquid Mirror Auto Spa | Its public repository and live site. Pictures taken with every form and payment request blocked; nothing was submitted |
| ERA Solutions LMS | Robert's own pull requests: student Showcase (merged), staff review, finished-lesson access (both open). Pictures are cropped from screenshots Robert attached to them. They show sample students. The design mock-ups in the repository are by a teammate, so they are not used. Robert confirmed on 2026-12-18 that ERA Solutions agreed to the screens being public |
| Legacy Leaders 7 | Robert's commits |
| Dark Horde | README, changelog and workflows. Pictures: Robert's screenshots, 2026-12-18. Player names are painted over, not blurred, and the roster screen is not used because it is mostly names |
| Portfolio 2.0 | This repository |

## Open items

| Item | Revisit when |
|---|---|
| All new wording: the Liquid Mirror and LMS descriptions, case studies, philosophy examples, the AI note and the capability examples | Robert reviews this round |
| "Key decisions" on Liquid Mirror and Portfolio 2.0 describe what was built. Only Robert can confirm they made each call | Robert reviews this round |
| The live site's skills list and share image do not name PostgreSQL. The new pages do (Robert, 2026-12-18) | Release: the new homepage replaces that list. Update `src/app/(site)/opengraph-image.tsx` then |
| Dark Horde's case study says version 2.1.0, which Robert confirmed as published on 2026-12-18. The screenshots show 2.1.0 features (problem reports, real item names in the bank), but their title bar and report form still read 2.0.1, because the version number was raised later. Robert confirmed 2.1.0 on 2026-12-19 | Before release: check the version is still current |
| LMS status ("two in review") | When those pull requests merge, and before release |
| Portfolio 2.0 pictures show the previous version | After the last visual change, before release |
| Case studies live at `/preview/work/…`, hidden like the homepage preview | Release: set `HOME_PATH` in `src/content/site.ts`, move the route, add the pages to the sitemap |
| Performance target of 90 | Speed work, near the end (Robert's decision) |
