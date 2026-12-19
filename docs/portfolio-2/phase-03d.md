# Portfolio 2.0, Phase 03D: capabilities

**Status:** fourth version, built on 2026-12-19 from the mockup Robert approved (`concepts/capabilities-4/`). Not on the live site.
**See it:** `/preview#capabilities`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording and the labels in the pictures | `src/content/capabilities.ts` |
| Section | `src/components/site/Capabilities.tsx`, `CapabilityStory.tsx` |
| Scrolling | `src/lib/capability-story.ts` |
| Layout and pictures | `src/styles/capabilities.css` |
| Tests | `tests/site/capabilities.spec.ts` |

- The stage stays on screen while three short scrolls follow one button: drawn, built, sent, released.
- The page scrolls as normal. When scrolling pauses between two steps, it carries on to the next one in the same direction.
- Pressing the button, or one of the four marks on the right, also moves the story.
- With reduced motion or paused motion, each step simply appears and nothing carries on by itself.
- Without JavaScript, or on a screen shorter than 34rem (a phone on its side), the four areas are a plain list.
- Nothing runs while the picture is still, and no library was added.
- If a press's scroll is interrupted, it carries on to the step it was going to. Scrolling by hand always wins.
- If the page takes over 3 seconds to start, the plain list shows for that visit. Check how often that happens on a real phone, with the speed work before release.

## Decisions

| Decision | Who and when |
|---|---|
| UI/UX & Design Systems comes first, so the areas follow the order work happens | Robert, 2026-12-19 |
| The "Where I used it" links are left out | Same |
| "Book now", "Booked", "44 px", "Tested", "Reviewed" and "Live" are labels in the pictures | Same |

## Earlier versions

| Version | Why it was replaced |
|---|---|
| A list beside a diagram of a web app (2026-12-18) | Robert asked for a stronger centerpiece |
| A copper ribbon pinched at six stops (2026-12-19, commit `bfe98ed`) | Robert: "way too busy and the visuals of the copper waves feel off" |
| Four steps on a line, with a card of facts (2026-12-19, commit `503aea0`) | Robert: "It still feels really busy" |

The mockups in `concepts/capabilities*/index.html` still open. Their build files were removed because they read the old content; they are in git history.

## Open items

| Item | Revisit when |
|---|---|
| Finger scrolling has only been tested in a simulated phone, not on a real one | The real-phone check before release |
| Case study picture "Capabilities diagram" shows the first version | After the last visual change, before release: new picture, alt text and caption in `projects.ts` |
| Full test run in three browsers, and speed. Only this section's and the whole-page checks ran | Before release |
