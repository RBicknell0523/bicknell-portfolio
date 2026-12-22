# Projects 2: each large project is a scene

2026-12-18. Robert approved the mockup (`concepts/projects/index.html`) and said "Build it".

## What changed

| | Before | After |
|---|---|---|
| Large projects | Picture beside text, inside the page column | Large title, screen running off alternating edges, text in one row below |
| Depth | One picture | A second real screen in front, and the hero's copper behind |
| Dark Horde, Portfolio 2.0 | Boxed cards | No boxes, larger titles, staggered from 1024px |
| Phones | Whole screenshots, small | Edge to edge, cropped so they stay readable |
| Wording, earlier projects | | Unchanged |

## Decisions

- The copper is a still picture of the hero's ribbons, one per theme (about 25 KB each). Only the one for the current
  theme is shown, and it loads when needed. Live ribbons here would add graphics work to every project.
- Scroll depth is CSS only, so it adds no script. Browsers without scroll-driven animation, reduced motion, and the
  hero's "Pause motion" button all give a still layout.
- From 1024px both screens are sized from the same height, so they overlap the same way on a laptop and a 2560px monitor.
- Each large project fits on one screen (Robert, 2026-12-18: "they should each fit inside of the viewport"). The picture
  takes the height left by the header, title and text, so its lower edge is cropped. A test checks six window sizes.
- The front screen's movement is capped so it cannot reach the text. A test checks this at four sizes.
- Titles over the copper: lowest measured contrast 3.71 (light, 2560px). Large text needs 3.

## Open

| Item | When |
|---|---|
| The ERA Solutions screenshots are small (1040px), so they look slightly soft on large monitors | Robert sends larger ones |
| Full test run in three browsers. Only the Projects, case study and whole-page checks ran for this change | Before release |
| Speed was not measured again | Speed work, near the end |
| If the ribbons change, recapture `public/images/ribbons/` | When the hero shader changes |
| Case study picture "Capabilities diagram" still shows the old database label | After the last visual change |
