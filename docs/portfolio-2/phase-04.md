# Phase 04: case studies

**Date:** 2026-12-19. **Status:** design and content approved in the independent review, 2026-12-20 (9.5 out of 10). Not an approval for release.
**Started from:** the "Phase 3 Approval & Phase 4 Refinement" brief, at commit `bf5e497`.
**Pictures:** [`phase-04/`](phase-04/)
**Final wording and fact check:** [refinement-4.md](refinement-4.md). It replaces the wording described and pictured here.

## Summary

- The pages showed what was built, but rarely why or what was hard. Each now opens with its type, role and status, then says its purpose and what Robert did.
- Four of the five tell one real problem: what was wrong, what was decided, what came of it.
- Every page ends with the next project, the other projects and a contact button.
- Layouts, pictures and animations were kept. No new dependencies.

## Homepage points from the brief

| Point | Result |
|---|---|
| ERA Solutions duties | Slightly less space between the three. Web Development stays first |
| "Book now" in Capabilities | A line under it now says it is an example and what pressing it does |
| Repeated copper in Projects | Left alone. The three large projects already use different ribbons on alternating sides |
| "My contributions" | Already the only label used. One old mention in the notes was corrected |
| Project types on the homepage | Unchanged. Checked against the last version |

## Each case study

| Project | Kept | Added |
|---|---|---|
| Liquid Mirror | The booking in four steps | Why the deposit is a fixed $15, and what happens if the payment page cannot open |
| ERA Solutions LMS | Student and staff phones, lesson states, team credit | What the platform is for, and how work is checked and reviewed. No problem story: see below |
| Legacy Leaders 7 | Concept and live site comparison | The headline that never stopped, with credit to the teammate who suggested the fix |
| Dark Horde | The moving view, the release steps | One player with two names, and the rules Robert set |
| Portfolio 2.0 | Design cards, theme comparison | The two Capabilities designs that were turned down |

## Where each claim comes from

| Claim | Source |
|---|---|
| Liquid Mirror: real deposits | Robert, 2026-12-19 |
| Fixed deposit and its reason, request sent before payment | Public repository: commits `e474d13` and `fb694fa`, `ContactForm.tsx`, the checkout route |
| LMS: what the platform holds, built and run by its own developers | Robert, 2026-12-19 |
| LMS: work sent for review with test notes | Robert's pull requests, and the approved Experience wording |
| Legacy Leaders 7: the headline, the teammate's suggestion, under 5 seconds | Pull requests 2 and 3 and the review on 2. The code adds up to 4.6 seconds |
| Dark Horde: names, 17 repaired records | Pull request 7 |
| Dark Horde: bounties, shop, signed records | Pull requests 13, 14 and 15. Robert made the rules (2026-12-19) |
| Portfolio 2.0: two designs turned down as too busy | Robert's decisions on 2026-12-19, and `concepts/` |

## Deliberately left out

| Item | Why |
|---|---|
| How the LMS code works, and a problem story for it | The code is private. Robert approved describing the concept of the platform only |
| A limit of signed records in Dark Horde | A changed copy of the addon could still pass on a false name. The page only claims that new records are refused |
| Two newer LMS pull requests | Still in review, and about the private code |
| Results such as bookings, visitors or sales | There are no figures to support them |

## New wording

Everything here is new and waiting for Robert. It is all in `src/content/projects.ts`.

| Where | Check especially |
|---|---|
| The purpose, on all five pages | Legacy Leaders 7: "introduce the founders, explain what happens after someone books, and work well on a phone" |
| My contributions, on all five pages | That each verb is right: designed, built, set, added, fixed, tested |
| Role | "Designer and developer", and "Developer" for the LMS |
| Problem, decision and result | Four pages |
| Rules that keep it fair | Dark Horde |
| Working with the team | ERA Solutions LMS |
| Example button: press it for the next step | Homepage, Capabilities |

## Technical and visual changes

| Change | File |
|---|---|
| Opening facts, purpose, contributions, page ending | `CaseStudy.tsx` |
| New kind of section, `challenge` | `CaseSections.tsx`, `projects.ts` |
| Example line under the button | `CapabilityStory.tsx`, `capabilities.ts`, `capabilities.css` |
| Duty spacing | `site.css` |
| Phones: the last Portfolio 2.0 design card left only 17 px above the next heading, now 64 px or more | `site.css` |
| A press in the Capabilities story could stop between two steps if something halted the scroll before it moved. It now checks that it arrived after every press | `capability-story.ts` |
| Tests cover the new content and links | `case-study.spec.ts` |

## Checks

| Check | Result |
|---|---|
| Types, lint, build | Clean |
| Normal build without the preview switch | The hidden pages return "not found" (1 passed) |
| Complete run 1: Chromium, Firefox, WebKit | 792 passed, 24 skipped, 3 failed. All three were the same Capabilities test |
| Cause of those | Two real bugs: the new example line covered the button on the last step, and a stopped scroll could leave the story between two steps. Both fixed. 42 of 42 repeats passed |
| Complete run 2, with both fixes | 793 passed, 24 skipped, 2 failed |
| Those two | Chromium ran out of time on a slow keyboard test, which now has more time and the same checks. Firefox once marked no section in the menu: 44 repeats passed, cause unknown |
| Complete run 3, final version | **795 passed, 24 skipped, 0 failed** |
| Live site | No files under `src/app/(site)` changed. Nothing was pushed |

The 24 skipped are checks that only apply to one browser.

## Known issues and next steps

- Test failures still being tracked are in [deferred.md](deferred.md#test-failures-being-tracked).
- Speed, real phones, real Safari and screen readers were not checked in this phase.
- Next: [Phase 05](phase-05.md).

## Review handoff

Please look at:

1. Whether each page says clearly what Robert did and what the team did.
2. The four problem stories, against the sources above.
3. Whether the ERA Solutions LMS page is convincing without a problem story.
4. The opening and the ending of each page, in both themes.

---

## First build (same day, before this refinement)

Built 2026-12-19 from the mockups Robert approved (`concepts/case-study/` and `concepts/case-studies-2/`).

### All five pages

- A large title, then the main picture. It starts as a small window and grows to full size with the first scroll (`CaseOpening.tsx`, Robert's request, 2026-12-19). With reduced motion or no JavaScript it is full size from the start.
- My contributions, next to the short facts. "AI-assisted development" is the last item in "Built with".
- The project's own sections, then the next project as a large link. The content is `sections` in `src/content/projects.ts`; `CaseSections.tsx` has one component for each kind.
- Project screenshots use `Shot.tsx`, which asks for higher quality (90) than other pictures (75).

### Liquid Mirror

- "One booking, start to finish" tells the booking in four steps on real phone screens.
- Desktop: one phone stays in place and shows the current step. Phones, very short windows and no JavaScript: each step has its own picture.
- Weekday / Weekend swaps two real calendar screens.
- Pictures were taken 2026-12-19 from the public site with every form and payment request blocked.

### The other four

| Project | Sections |
|---|---|
| ERA Solutions LMS | Two phones, student and staff, take turns in front. A switch shows a finished lesson still open, or closed |
| Legacy Leaders 7 | A line to drag between the concept and the live site. What I built |
| Dark Horde | The view moves around the real window. The four steps of a release |
| Portfolio 2.0 | Design directions as cards that slide over each other. A line to drag between dark and light |

### Where the pictures came from (2026-12-19)

- Legacy Leaders 7 and Portfolio 2.0: photographed again at 2.5 times the detail, phones at 3 times. Every form and API request was blocked.
- LMS student and lesson screens: Robert's local copy of the finished-lesson branch, at 2.5 to 3 times the detail. The sample students and projects were in a temporary copy of the local practice database.
- LMS staff review and class screens: still the first pull request screenshots, at 1 time the detail.
- Dark Horde: Robert's screenshots at their full size, with player names painted over.

### Confirmed by Robert

- The ERA Solutions LMS work is part of their job at ERA Solutions (2026-12-19). The case study can say so.

### Open, before release

- Robert checks the new wording: the two headings, the step titles, steps 1 and 2, and the opening hours.
- Robert checks the new wording in the other four: section headings, step titles, the "Show the class", "Still open", "Closed" and "Ask a crafter" sentences, the four release steps, and the descriptions of the design directions.
- Retake the LMS staff review and class screens (`era-lms-phone-queue`, `era-lms-phone-class`) at 3 times the detail. The local staff branch did not stay running on 2026-12-19.
- Dark Horde: the screenshots show 2.1.0 features (problem reports, real item names in the bank), but their title bar and report form still read 2.0.1, because the version number was raised later. Robert confirmed 2.1.0 on 2026-12-19. Optional: retake them in the published version with a larger game window, for the right number and a sharper picture.
- Portfolio 2.0 pictures were retaken on 2026-12-19. Needed again after any later visual change.
- Recheck the Liquid Mirror prices, deposit and opening hours shown in the pictures against the live site.
- A real-phone check.
