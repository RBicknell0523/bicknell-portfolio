# Portfolio 2.0, Phase 03A: navigation and hero

**Status:** built on `redesign/portfolio-2`. Look approved by Robert on 2026-12-18. Not on the live site.
**See it:** `/preview`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`. Other builds return 404.
**Wording:** [approved-copy.md](approved-copy.md). **Requirements:** [phase-03-requirements.md](phase-03-requirements.md).

## What was built

| Part | Where | Notes |
|---|---|---|
| Content | `src/content/site.ts`, `src/content/hero.ts` | Wording lives here, not in components |
| Header | `src/components/site/SiteHeader.tsx` | RB mark, links, résumé, theme switch. Sticky only at 48rem+ wide and 32rem+ tall. Its surface fades in on scroll and its size never changes |
| Phone and tablet menu | `src/components/site/MobileMenu.tsx` | Native `<details>`, so it opens without JavaScript. Used below 1024px |
| Hero | `src/components/site/Hero.tsx`, `HeroHeadline.tsx` | The design-system specimen uses the same headline component |
| Copper ribbons | `src/lib/copper-ribbons.ts`, `HeroRibbons.tsx` | Original Concept D shader, WebGL 1, no library |

## Ribbon behaviour

- Start after the page has loaded, and compile in the background.
- Stop while paused, scrolled out of view, or in a hidden tab. Pausing freezes the picture where it is.
- With reduced motion, one still frame is drawn.
- When WebGL is missing, the shader fails, or the graphics context is lost, a static copper glow shows instead.

- Transparent areas carry no colour (premultiplied output). Before this fix, Robert's browser showed a solid copper box behind the ribbons. Afterwards the homepage and isolation specs passed (162 passed, 6 skipped); the full matrix below predates it. The frozen Concept D prototype still has the old blending.

## Changes from Concept D

- The headline is four short lines, because the approved headline is two sentences.
- Below 1024px the ribbons sit under the text, so moving light never runs behind words.
- The header keeps one height. The concept shrank it on scroll.

## Results

| Check | Result (2026-12-18, Windows) |
|---|---|
| Full browser matrix, Chromium, Firefox and WebKit | 513 passed, 0 failed, 12 intentional skips |
| Build without the preview flag: `/preview` and `/design-system` return 404 | 3 passed |
| Lint, 46 contrast checks, type check, build | Pass |
| Lighthouse accessibility, best practices | 100, 100 |
| Largest paint, mobile, limits really applied | 1.31 s (target 2.5 s), performance 100 |
| Largest paint, mobile, simulated | 2.91 s, performance **68** (target 90, **not met**) |
| Largest paint, desktop, simulated | 0.66 s, performance 81 |
| Layout shift | 0.009 or less (target 0.1) |

Lighthouse figures are medians of 5 runs with other programs open, taken just before a final fix to how the
ribbons recover from a lost graphics context. That fix doesn't change the normal load path.

Evidence: [screenshots and Lighthouse data](evidence/phase-03/).

## Open items

| Item | Why it's open | Revisit when |
|---|---|---|
| Section headings on `/preview` have no content, only a "not built yet" note | They give the navigation real destinations | Each section is built (03B onwards) |
| No "current section" highlight in the navigation | Needs finished sections | All sections exist |
| Simulated mobile Lighthouse performance is below the 90 target | Opening a WebGL context is one blocking step inside the browser (2 to 404 ms measured, cold and warm). Without WebGL the page scores 100. Moving the ribbons to a worker (`OffscreenCanvas`) would remove it, at the cost of more code and a second path for older browsers | Before release, once every section exists |
| SEO score of 60 | The preview is deliberately `noindex` | The page replaces `/` |
| Facts to confirm | Listed in [approved-copy.md](approved-copy.md) | Before the affected section is published |
