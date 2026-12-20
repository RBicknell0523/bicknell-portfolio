# Phase 06: phones, tablets and large screens

**Date:** 2026-12-20. **Status:** audit done, changes not started.
**Started from:** the "Phase 5 Closeout and Phase 6 Implementation" brief, at commit `3e63293` (Phase 05 closed).
**Evidence:** [`phase-06/`](phase-06/). Baseline pictures and measurements in [`phase-06/before/`](phase-06/before/).

## 1. Audit

### How it was done

| Item | Detail |
|---|---|
| Pages | Homepage and all five case studies |
| Sizes | 18: 320, 360, 375, 390, 414 and 430 wide phones; two phones on their side (667 x 375, 844 x 390); 768, 820, 1024 x 768 and 1024 x 1366 tablets; 1280 x 600, 1280 x 800, 1440, 1920, 2560 and 3440 |
| Themes | Dark and light, 216 page loads in all |
| Browser | Chromium. Below 600 px it imitated a touch phone (touch, mobile viewport, 2x pixels). **This is emulation, not a real phone** |
| Measured on every load | Sideways overflow, anything running off screen, controls under 24 px (and under 44 px on touch sizes), text under 12 px, clipped text, header height |
| Looked at | First screen at all sizes; full scroll-throughs at 320, 390, 768, 1024, 1440 and 2560; the menu open on phones |

### What is already right

- No sideways overflow at any size, in either theme.
- Nothing runs off screen by accident. No clipped text. No text under 12 px.
- Tablets (768 to 1024) and desktops read well. The desktop baseline is the approved design.
- Swiping over the copper scrolls the page normally: a 400 px swipe moved the page 400 px.
- The menu opens and closes by touch and with Escape. Focus returns to the Menu button.
- Light and dark are equally finished on every page checked.

### Findings

| # | Where | What | Seriousness |
|---|---|---|---|
| 1 | Phone on its side (375 to 430 tall), homepage | The headline is sized by width, so only "Driven by curiosity" fits. The copper, the text and both buttons are below the screen | **Blocking** |
| 2 | Phone on its side, case studies | The title fills the screen. The buttons are below it | **Blocking** |
| 3 | Phone on its side, all pages | The header takes 21% of the height | High |
| 4 | Phone on its side, menu | The menu is taller than the screen. "Résumé" and the theme button are cut off | **Blocking** |
| 5 | Short laptop, 1280 x 600 | The hero's buttons are cut off at the bottom of the first screen | High |
| 6 | Phone, hero | The copper is only a band at the bottom. At 320 x 568 none shows on the first screen. The hero loses its main picture | High |
| 7 | Touch sizes | Footer links are about 20 px tall. Menu rows are about 32 px. Capabilities step buttons are 24 px wide. The "Book now" demo button is under 24 px at two sizes | Medium |
| 8 | Phones | Pause motion is only in the hero. Once scrolled, it can only be reached by going back to the top | Medium |
| 9 | Phone, case study opening | The opening picture starts small and grows to only about 350 px wide, under a large empty gap | Medium |
| 10 | Phone, Capabilities | Large empty space between the picture and the text; the text sits low | Low |
| 11 | Phones | The copper does not answer touch at all | Low: an opportunity, not a fault |
| 12 | Phones | The homepage is 20 screens tall at 390 px, 30 at 320 px | Note: most of it is the Capabilities story and the projects, both approved |

Pictures: [first screens, dark](phase-06/before/first-home-dark.webp), [light](phase-06/before/first-home-light.webp), [a case study](phase-06/before/first-liquid-mirror-dark.webp), [menus](phase-06/before/menus.webp), and the `scroll-*` sheets.

## 2. Proposed changes

1. **Phones on their side and short screens:** size the hero headline and case study titles by height as well as width, shrink the header, and let the menu scroll inside itself.
2. **Phone hero:** bring the copper up behind and around the headline, so it is the first thing seen, keeping the text readable over it.
3. **Touch targets:** at least 44 px for footer links, menu rows and Capabilities steps, without changing how they look.
4. **Pause motion in the menu** on touch sizes, using the existing control.
5. **Case study opening on phones:** the picture starts and ends full width, with no empty gap.
6. **Capabilities on phones:** close the gap between picture and text.
7. **Copper on touch:** a light that follows the finger while it touches, never stopping the scroll.

Desktop stays as approved. Each change is checked at every size in both themes.
