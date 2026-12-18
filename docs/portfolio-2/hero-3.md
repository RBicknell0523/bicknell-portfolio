# Hero 3: the ribbons become the environment

2026-12-18. Robert's brief: the ribbons were too small and sat in a right-hand column. They should be a
full-bleed, cinematic environment. Headline, type, navigation, copy and buttons stay as they were.

Not approved yet. No other section changes until Robert has seen this.

## What changed

| | Before | After |
|---|---|---|
| Desktop width | 56%, right side only | 82% |
| Height | The hero, below the header | The whole hero, and behind the header |
| Strips | 5 thin ones | 4 large ones at different depths |
| Behind the headline | Nothing | The strips fade in under it |
| Phone | A 208px band under the buttons | Its own upright composition, the full hero |
| Light theme | Same lighting as dark | Its own lighting: distance is haze instead of shadow |
| Pointer | Small shift | Near strips move more than far ones, bend toward the pointer, and their reflections turn |

Unchanged: pause button, reduced motion (one still frame), the static glow without WebGL, no drawing off screen
or in a hidden tab, 30 frames a second on desktop and 20 on phones. Touch screens have no pointer effect.

## Keeping text readable

- The shader fades the metal toward the text side, with no edge.
- The intro has a soft clearing in the page color (`data-clearing` in `src/styles/site.css`).
- A test measures the worst pixel behind each hero and header text: 12 moments over five minutes, the pointer in
  different places, both themes, 390px and 1440px.

| Lowest contrast found | Needed | Phone dark | Phone light | Desktop dark | Desktop light |
|---|---|---|---|---|---|
| Intro | 4.5 | 7.15 | 4.78 | 7.65 | 4.99 |
| Copper word | 3 | 5.23 | 5.46 | 4.13 | 5.30 |

The copper word is a gradient, so its figure averages two of its stops.

## Cost

- Lighthouse on mobile: 73, 75, 74. It was 75, 74, 73 before. Accessibility 100. The speed target (90) is still open.
- The canvas is capped at 1.4 million pixels, so large screens do not cost more.
- On Robert's PC the ribbons held 27 of 30 frames a second on desktop and 20 of 20 at phone size. Not measured on a
  real phone or a slow laptop.

## Checks

Lint, types and build pass. 712 tests passed, 0 failed, 20 skipped (the contrast test runs in Chromium only, as do
others). The hidden preview still returns 404 in a normal build (3 passed).

## Evidence

`evidence/hero-3/`: `before-after-1440.webp`, `before-after-390.webp`, single pictures in `before/` and `after/`,
recordings and storyboards in `recording/`. The blue dot in the recording stands in for the mouse pointer.

## Open

| Item | When |
|---|---|
| Robert approves the hero | Before work on other sections |
| Portfolio 2.0 project pictures still show the old hero | After the last visual change |
| Frame rate on a real phone | Before release |
