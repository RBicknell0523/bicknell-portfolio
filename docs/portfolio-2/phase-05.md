# Phase 05: cinematic motion

**Date:** 2026-12-20. **Status:** **closed 2026-12-20.** Reviewed at 9.5/10; closeout run in [refinement-5.md](refinement-5.md#16-closeout-run-after-the-review-of-cec942c).
**Started from:** the "Phase 5: Cinematic Motion & Interactive Experience" brief, at commit `f790456`.
**Recordings and pictures:** [`phase-05/`](phase-05/)

## Summary

- Opening a project now carries its title and picture from the homepage into the case study. The way back does the same in reverse.
- The large "Next project" title becomes the title of the next page.
- "All projects" returns to the project the visitor came from, not to the top of the list.
- It uses the browser's own page transitions. No library was added, and links are still ordinary links.
- Two older faults were also fixed: links kept the old theme's colors for over 400 ms, and Back could jump to the start of a section.
- No layout changed. One sentence of text changed, as the brief suggested.

## Motion audit

| What | How it works today | Decision |
|---|---|---|
| Entrances and reveals | CSS, shared durations and curves in `motion.css` | Keep |
| Scroll stories | Scroll-driven CSS, still where unsupported | Keep |
| Hero copper | WebGL, 20 to 30 frames a second, stops off screen and when paused | Keep. Already effective |
| Capabilities | Buttons and scroll share one controller | Keep |
| Case study opening | The picture grows with the first scroll | Keep. The transition ends exactly where it begins |
| Theme change | One cross-fade of the page | Fixed, see below |
| Page changes | Full page loads, no motion | New in this phase |
| Animation libraries | None in the new design | None added |

## Motion system

| Level | Where | Time | Curve |
|---|---|---|---|
| Cinematic | Between pages | 640 ms | `--ease-travel`: leaves at once, lands softly |
| Expressive | Capabilities, hero words | 280 to 440 ms, or the visitor's scroll | Existing |
| Controlled | Case study demonstrations | Follows the visitor | Existing |
| Subtle | Section headings | 600 ms | `--ease-arrive` |
| Minimal | Links, buttons, menu | 180 to 380 ms | `--ease-state` |
| Still | Paragraphs | None | None |

## How pages are joined, and why this way

| Option | Back and Forward | Cost | Verdict |
|---|---|---|---|
| Browser page transitions (cross-document) | Animated | One small script and one stylesheet | **Chosen.** Also what the original specification named |
| React's `ViewTransition` with Next.js links | Not animated, says Next.js's own guide | Every page change becomes client-side, so every start-up script needs rework | Not chosen |
| An animation library | Has to be built | A new dependency and intercepted clicks | Not chosen |

- `src/lib/travel-script.ts` names the parts both pages share, just before one page is left and the other shows.
- `src/styles/travel.css` says how they move.
- Nothing intercepts a click. If the script fails, the page still loads.
- Pointing at a case study link fetches that page early, where the browser supports it.

## Opening a project

| Part | What it does |
|---|---|
| Picture | Travels from the homepage into the small window where the case study's opening begins |
| Title | Each word travels by itself. A word that moves to another line fades instead, so no words cross |
| Header | Stays in place |
| Everything else | Fades out in 220 ms. The new text starts to appear after 160 ms and is complete at 580 ms |

| Project | Picture | Title |
|---|---|---|
| Liquid Mirror | Two different pictures. The services page travels, then the homepage picture fades in as it lands | Travels |
| ERA Solutions LMS | Same picture | Travels |
| Legacy Leaders 7 | Same picture | Travels |
| Dark Horde | Same picture | Fades: on the homepage it sits under the picture, and would pass behind it |
| Portfolio 2.0 | Same picture | Fades, same reason |

Pictures are cropped to their moving frame, never stretched.

## Next project

- The next title travels up and becomes the page title. The new picture rises into place, because the page before has no picture of it.
- "More projects" and links from other sections use a plain fade. Their small text is too different from a page title to move well.

## The opening of a case study

| Way in | What happens |
|---|---|
| From the homepage | The picture lands in the opening's small window. Scrolling grows it, once |
| From another case study | The picture rises into that window |
| Direct visit or reload | The opening as before, with no transition |
| Back and Forward | The same transitions, at the scroll position the visitor left |
| Reduced or paused motion | The page simply loads |

The homepage does not repeat its entrance when a visitor returns from a case study.

## Theme and small interactions

| Finding | Fix |
|---|---|
| Links and buttons kept old theme colors more than 400 ms after a change, also with motion paused | Colors now change at once, under the page's cross-fade |
| Hover, focus, menu and button feedback | Reviewed. Consistent already, unchanged |

## Accessibility

- Reduced motion switches page transitions off completely.
- Paused motion skips them on both pages, and stays paused from page to page.
- Links, keyboard use, focus and page titles work as before, because each page still loads in full.
- The page can be used during a transition.

## Browsers

| Browser | Result |
|---|---|
| Chromium 161 | Full transitions |
| Firefox 162 | Full transitions |
| WebKit 27.2, Safari's engine | Full transitions, after three fixes listed below |
| Older browsers | Ordinary page loads. Tested by taking the feature away |

Three things Safari's engine needed:

| What went wrong | Fix |
|---|---|
| The return began before the page had scrolled to the project | The script scrolls there first. Firefox needed this too |
| The title and header disappeared, then popped back at the end | New parts are kept inside their own box |
| On the return, the copper and text were missing until the end | The arriving page gets its own layer, in Safari only |

The last two passed every earlier test, because those checked that parts matched, not that they could be seen. They were found by looking at the recordings. A new test now compares the end of a transition with the finished page.

WebKit writes "Prefetch request denied" in its console on a local, unencrypted address. It asks for HTTPS, which the real site has.

## Performance

- Only position, size and opacity move. No scroll listener or running timer was added.
- A slow picture holds the transition for at most 0.9 seconds, and the page is already usable.
- Pages still load in full, so the copper animation and its listeners end with the page.
- Lighthouse was not measured. It stays in the speed phase.

| Measured on this computer, production build, Chrome | Result |
|---|---|
| Memory after 20 round trips | 4.2 MB, from 4.1 MB at the start |
| Event listeners after 20 round trips | 368, the same as at the start |
| Script added to each page | 1.3 KB compressed |
| Time between frames during a transition | 4.2 ms typical, 50 ms worst single frame |

## Phase 04 carryover

| Item | Result |
|---|---|
| Outdated pictures | Retaken in [`refinement-4/`](refinement-4/): "Full-stack developer" and "two developers" now show |
| Liquid Mirror description | "Customers compare services, pick a time, and request a booking with a deposit." The suggested sentence was two lines too long for the one-screen layout on phones |
| Liquid Mirror's "you're booked" message | Tracked in [deferred.md](deferred.md) as work on that website. Its repository was not touched |

## Checks

| Check | Result |
|---|---|
| Types, lint, contrast | Clean |
| Production build | Passes |
| Complete run 1, Chromium, Firefox and WebKit | 861 passed, 24 skipped, 3 failed: the suggested Liquid Mirror sentence made its scene too tall on phones |
| Complete run 2, with the shorter sentence | 864 passed, 24 skipped, 0 failed |
| Complete run 3, after the Safari fixes. **Final code** | **868 passed, 26 skipped, 0 failed** |
| Built without the preview flag | 1 passed: the preview pages return 404 and the live homepage works |
| WebKit philosophy test corrected in Phase 04 | Passed in all three runs |
| Live site | No files under `src/app/(site)` changed. Nothing was pushed |
| Closeout, [refinement-5.md](refinement-5.md) | Last complete run: 907 passed, 46 skipped, 1 timeout while the computer was busy |

The skipped checks only apply to some browsers.

## Recordings

All in [`phase-05/`](phase-05/), in real time. The round pointer was added for the recordings.

| File | Shows |
|---|---|
| `projects-dark.webm`, `projects-light.webm` | All five projects, opened and returned from |
| `next-dark.webm`, `next-light.webm` | "Next project" through all five |
| `back-and-forward.webm` | The browser's Back and Forward |
| `direct-visit.webm` | A case study opened directly |
| `theme-change.webm` | Theme changes on both kinds of page |
| `reduced-motion.webm`, `paused-motion.webm` | No travel |
| `fallback.webm` | A browser without page transitions |
| `phone.webm` | Phone width |
| `firefox.webm`, `webkit.webm` | The other two engines |

## Self-review

| View | Answer |
|---|---|
| Hiring manager | The project stays in sight the whole way in. Its text is readable in about half a second |
| Technical lead | One script, one stylesheet, ordinary links. Every fallback is an ordinary page load |
| Designer | One strong movement per page change. Text, controls and the hero were left alone |

## Files changed

| File | Change |
|---|---|
| `src/lib/travel-script.ts`, `src/styles/travel.css` | New: the transitions |
| `src/components/site/ProjectTitle.tsx` | New: a title in separate words |
| `src/app/(preview)/layout.tsx` | Loads the script, and fetches case studies early |
| `CaseStudy.tsx`, `CaseOpening.tsx`, `SelectedWork.tsx` | Mark the shared parts. "All projects" returns to the project |
| `src/content/projects.ts` | The return address and the Liquid Mirror sentence |
| `src/lib/theme.ts`, `src/styles/motion.css` | Theme colors change at once. No repeated entrance |
| `StickyHeaderOffset.tsx` | Back no longer jumps to the start of a section |
| `tests/site/travel.spec.ts` | New: 25 tests in each browser. Two are skipped in Firefox, which cannot photograph a transition held still |
| `tests/site/case-study.spec.ts` | "All projects" now expects the project |

## Known issues and deferred work

- Closeout: pages restored by Back showed an old theme and pause, and could lose their motion. Fixed in [refinement-5.md](refinement-5.md).
- In Safari's engine, the old text disappears at once on the return, instead of fading.
- The Firefox menu marker that failed once is still open. It did not fail in this phase, and the cause is still unknown.
- Not checked: a real phone, real Safari, screen readers.
- Everything postponed is in [deferred.md](deferred.md). Phase 06 has not been started.

## What to review independently

1. Open each project from the homepage, then press "All projects". The picture should never jump or stretch.
2. Liquid Mirror's change of picture, in both themes.
3. "Next project" through all five.
4. Back and Forward, also halfway through a transition.
5. Change the theme during a transition, and on both kinds of page.
6. Pause motion on the homepage, then open a case study.
7. Back into the middle of Capabilities, starting from the "Capabilities" menu link.
