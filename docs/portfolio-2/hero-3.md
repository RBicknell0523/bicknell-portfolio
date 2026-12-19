# Hero 3: the ribbons become the environment

2026-12-18. Robert's brief: the ribbons were too small and sat in a right-hand column. They should be a
full-bleed, cinematic environment. Headline, type, navigation, copy and buttons stay as they were.

Robert approved the phone version on 2026-12-18 ("Hero looks great on mobile").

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
  different places, both themes, 390px, 1440px and 2560px.

| Lowest contrast found | Needed | 390 dark | 390 light | 1440 dark | 1440 light | 2560 dark | 2560 light |
|---|---|---|---|---|---|---|---|
| Intro | 4.5 | 7.15 | 4.78 | 8.15 | 5.29 | 7.82 | 5.07 |
| Copper word | 3 | 5.37 | 5.44 | 5.45 | 6.30 | 3.83 | 4.80 |

The copper word is a gradient, so its figure averages two of its stops.

## Cost

- Lighthouse on mobile: 73, 75, 74. It was 75, 74, 73 before. Accessibility 100. The speed target (90) is still open.
- The canvas is capped at 1.4 million pixels, so large screens do not cost more.
- On Robert's PC, over several runs, the ribbons drew 21 to 27 of a possible 30 frames a second on desktop, and 17 to 20
  of 20 at phone size. Results varied with whatever else the PC was doing. Not measured on a real phone or a slow laptop.

## Large screens

Robert's monitor is 2560px wide. The page stopped growing at 1440px, so it looked like a small column in the middle.
The old hero had the same limit; the wide ribbons made it obvious. The pictures for this round stopped at 1920px,
which is why it was missed.

Now the base size grows with the window above 1440px, in every section and the case studies
(`html` in `src/styles/design-system.css`). Window height limits it, so the hero still fits one screen.

| At 2560 x 1300 | Before | After |
|---|---|---|
| Content width | 1328px (52%) | 1830px (71%) |
| Headline | 136px | 187px |
| Section headings | 72px | 99px |
| Intro text | 18px | 24.8px |

At 1440px and below nothing changes. Also fixed: "Built with" broke onto two lines in very narrow windows.

## Checks

Lint, types and build pass. The full run passed 731 tests and skipped 24. One contrast check ran out of time because six
were drawing at once; they now run one after another, and every Chromium test passed in a rerun. The hidden preview still
returns 404 in a normal build (3 passed).

## Evidence

`evidence/hero-3/`: `before-after-1440.webp`, `before-after-390.webp`, single pictures in `before/` and `after/`,
recordings and storyboards in `recording/`. The blue dot in the recording stands in for the mouse pointer.

## Open

| Item | When |
|---|---|
| Robert approves the desktop hero | Before release |
| Portfolio 2.0 project pictures show the new hero since 2026-12-18. Check them again | After the last visual change |
| Frame rate on a real phone | Before release |
