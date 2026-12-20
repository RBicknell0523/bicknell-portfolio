# Refinement 3: the homepage as one piece

**Date:** 2026-12-19. **Status:** built in the hidden preview, waiting for Robert and an independent review.
**Started from:** the "Phase 03 Final Design Refinement" brief. Its review looked at the version last pushed (`9c38c2a`), so several requests were already built: the Experience timeline, the copper behind Contact, the About layout and the five case studies.
**Pictures and recordings:** [`refinement-3/`](refinement-3/)

## Waiting for Robert

| Decision | Where | To undo it |
|---|---|---|
| New Experience layout for ERA Solutions | `compare-experience.webp` | `duties` in `src/content/experience.ts` |
| "My contributions" in place of "My part", on the homepage and in the case studies | Everywhere the label appears | `partTitle` and `aiNote` in `src/content/projects.ts` |
| The services page as Liquid Mirror's main picture on the homepage | `compare-liquid-mirror.webp` | `homeImage` in `src/content/projects.ts` |

## What changed and why

| Part | Change | Why |
|---|---|---|
| Navigation | Experience link. A copper line marks the section being read. The RB logo catches the light when pointed at | The section was only reachable from a link in About |
| Hero into Projects | The copper drifts and dims as the hero leaves | It used to be cut off |
| Projects | Each shows what kind of project it is, using the case study's wording | Readers see client, team or personal work at once |
| Project cards | Same picture quality as the large projects | They were missed in the last picture update |
| Liquid Mirror | Services and prices, with the booking cart in front | Shows the booking working, not only the look |
| Capabilities | "See it in" links to case studies in each step | Connects skills to real work |
| Experience | The ERA Solutions paragraph is split into three named duties, development first | One long paragraph hid the development work |
| Philosophy | Examples line up in one row, each linked to its case study | They started at five different heights |
| Theme change | The whole page fades as one picture | Parts used to change at different moments |
| Spacing | Less empty space before Dark Horde and around the Capabilities heading | Two section margins were adding up |

## Wording

| Before | After | Status |
|---|---|---|
| My part | My contributions | Waiting for Robert |
| Each case study shows my part in the work. | Each case study shows my contributions. | Waiting for Robert |
| (none) | See it in | New label, waiting for Robert |
| One ERA Solutions paragraph | The same three sentences, word for word, under the approved focus areas | Order changed only |

## Not done, and why

| Request in the brief | Reason |
|---|---|
| Interactive architecture diagram with glowing nodes and moving data | Robert turned down two versions as too busy and chose the scroll story. He confirmed keeping it on 2026-12-19 |
| More lighting behind Contact | The hero's copper is already there |
| Moving PostgreSQL and Prisma | Checked: the merged Showcase work (PR 974) includes server actions and a private image route. Prisma stays in the LMS case study only. No step claims that a project uses every tool listed |

## Checks

| Check | Result |
|---|---|
| Types, lint, build | Clean |
| Full run in Chromium, Firefox and WebKit | 793 passed, 24 skipped, 2 failed in Firefox |
| The two failures | Both were about the test, not the site. The Capabilities one passed 12 of 12 repeats. The pause button one pressed while the page was still scrolling: the test now waits, and passed 36 of 36 |
| Normal build without the preview switch | The hidden pages return "not found" (3 passed) |
| Live site | No files under `src/app/(site)` changed. Nothing was pushed |
| Found and fixed | On a 320 x 568 phone the new project links pushed the Capabilities text into the picture |

## About the pictures

- Widths: 1440, 1920 and 2560 in dark, 1440 in light. `home-*.webp` are contact sheets of the whole page.
- The "Before" pictures come from the previous build. In `compare-experience`, its copper line is already full because that build's motion had stopped. Compare the layout, not the line.
- Contact has no comparison because only its menu changed.

## Remaining concerns

- With three duties, the ERA Solutions entry is taller, so the Army entry starts lower on a laptop.
- Philosophy has no menu link, so nothing is marked while it is being read.

Postponed work is in one place: [deferred.md](deferred.md).

## Suggested next phase

Phase 04's case studies are built. What is left there is Robert's check of their wording, then Phase 05: moving from a project into its case study.
