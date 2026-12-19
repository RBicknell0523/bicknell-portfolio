# Portfolio 2.0, Phase 03D: capabilities

**Status:** third version, built on 2026-12-19 from the mockup Robert approved (`concepts/capabilities-3/`). Not on the live site.
**See it:** `/preview#capabilities`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording, plus the hint and the facts about the button | `src/content/capabilities.ts` |
| Section | `src/components/site/Capabilities.tsx`, `CapabilityFlow.tsx` |
| Layout, line and copper | `src/styles/capabilities.css` |
| Tests | `tests/site/capabilities.spec.ts` |

- The four areas are steps on one line. One button goes through them: drawn, built, sent, released.
- Pressing the button moves to the next step. Any step can also be picked on the line.
- Only the current area shows its description, tools and examples.
- The copper is the still picture of the hero ribbon that the Projects section uses. It shifts slightly with each step.
- From the heading down, it fits on one screen on desktop. On phones, the line to the examples fits on one screen.
- Without JavaScript, the line and button are left out and every area's details show.

## Decisions

| Decision | Who and when |
|---|---|
| UI/UX & Design Systems comes first, so the areas follow the order work happens | Robert approved the mockup, 2026-12-19 |
| The hint "Follow one button from design to release. Press it, or pick a step." and the button's facts are new words | Same |
| The booking is made up, so the note "An illustration, not a specific project." stays | Same |

## Earlier versions

| Version | Why it was replaced |
|---|---|
| A list beside a diagram of a web app (2026-12-18) | Robert asked for a stronger centerpiece |
| A copper ribbon pinched at six stops (2026-12-19, commit `bfe98ed`) | Robert: "way too busy and the visuals of the copper waves feel off" |

The mockups in `concepts/capabilities*/index.html` still open. Their build files were removed because they read the old content; they are in git history.

## Open items

| Item | Revisit when |
|---|---|
| Robert (2026-12-19): the built version "still feels really busy". A scroll story is mocked up in `concepts/capabilities-4/`. It leaves out the "Where I used it" links, and "Tested", "Reviewed", "Live" are new words | Robert chooses. If approved, it replaces this section |
| Case study picture "Capabilities diagram" shows the first version | After the last visual change, before release: new picture, alt text and caption in `projects.ts` |
| Full test run in three browsers, and speed. Only this section's and the whole-page checks ran | Before release |
