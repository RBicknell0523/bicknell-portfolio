# Portfolio 2.0, Phase 03D: capabilities

**Status:** redesigned on 2026-12-19 from the mockup Robert approved (`concepts/capabilities/`). Not on the live site.
**See it:** `/preview#capabilities`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## What was built

| Part | Where |
|---|---|
| Approved wording, plus the diagram's labels | `src/content/capabilities.ts` |
| Section | `src/components/site/Capabilities.tsx`, `CapabilityExplorer.tsx` |
| Layout, copper and light | `src/styles/capabilities.css` |
| Copper pictures | `public/images/ribbons/diagram-*.webp`, drawn by `concepts/capabilities/render-ribbons.mjs` |
| Tests | `tests/site/capabilities.spec.ts` |

- A copper ribbon runs through the diagram. Selecting an area lights the copper at the parts it covers.
- Only the selected area shows its description and examples. From 1024px all four always show their tools.
- The section fits on one screen (Robert: "they should each fit inside of the viewport"). A test checks six window sizes,
  and that no words touch. On phones the area buttons, diagram and details fit together, with the heading just above.
- Without JavaScript, every area's details show.
- The words between the stops ("request", "fetch") are left out on phones, where they crowded the names.

## Changes from Concept D

- The diagram runs across on desktop and downwards on phones.
- The diagram's deploy line now ends at the interface. In the concept it ended in empty space.
- The contour lines are gone. The copper ribbon replaces them.

## Results of the first version (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix | 555 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun |

## Open items

| Item | Revisit when |
|---|---|
| Robert finds the copper diagram too busy and its waves off (2026-12-19). Two calmer versions are in `concepts/capabilities-2/`. Robert wants an interactive flow in another form: `concepts/capabilities-3/` follows one button through the four areas | Robert approves a mockup; then rebuild this section. Its hint and the facts about the button are new words to approve |
| The diagram's labels, hint and note are new words, not part of the approved copy | Robert reviews this section |
| Case study picture "Capabilities diagram" shows the first version | After the last visual change, before release |
| Full test run in three browsers, and speed. Only this section's and the whole-page checks ran for the redesign | Before release |
