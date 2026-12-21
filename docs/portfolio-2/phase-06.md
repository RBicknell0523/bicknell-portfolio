# Phase 06: phones, tablets and short screens

**Date:** 2026-12-20. **Status:** implemented, waiting for Robert's review.
**Briefs:** "Phase 5 Closeout and Phase 6 Implementation", then "Phase 6 — Responsive Audit Approval and Implementation".
**Audit baseline:** `b5600e9`. **Evidence:** [`phase-06/before/`](phase-06/before/) and [`phase-06/after/`](phase-06/after/).

**Emulation, not real phones.** Every phone and tablet check here ran in desktop browsers (Chromium for the audit, plus
Firefox and WebKit for the tests) set to a phone-sized window with touch and 2x pixels. Nothing was checked on physical
hardware. See section 7.

## 1. Audit findings and what was done

| # | Finding (before) | Resolution | Evidence |
|---|---|---|---|
| 1 | Phone on its side: only "Driven by curiosity" fit on the first screen | Headline sized by height as well as width. From 640 px wide and under 512 px tall, the name and headline sit on the left, with the text and buttons beside them | [compare-landscape](phase-06/after/compare-landscape.webp) |
| 2 | Phone on its side: the case study title filled the screen | Title capped at 16% of the screen height. Title and text sit side by side, both starting at the top | Same picture, right pair |
| 3 | Phone on its side: the header took 21% of the height | Under 512 px tall the header is 56 px instead of 80 px. Now 14 to 15% | Section 4 |
| 4 | Phone on its side: the menu was taller than the screen | The menu scrolls inside itself (`100dvh` minus the header). Rows are a little tighter on short screens and stay at least 44 px | Test "the menu scrolls inside itself" |
| 5 | Short laptop (1280 x 600): hero buttons cut off | Also true at 1366 x 768 and 1280 x 800. The headline gains a height limit (`29svh - 7.75rem`) that only applies under about 860 px tall, and spacing tightens under 800 px tall | [compare-short-laptop](phase-06/after/compare-short-laptop.webp) |
| 6 | Phone: the copper was a strip at the bottom; none on a 320 x 568 first screen | The phone composition is redrawn: a steep sweep through the headline across the whole hero. The name and headline get a soft shade in the page colour, so the letters stay readable while the metal shows between and beside them | [compare-phone-hero](phase-06/after/compare-phone-hero.webp), [both themes](phase-06/after/phone-hero-both-themes.webp) |
| 7 | Touch: footer links 35 to 40 px wide, Capabilities steps 24 px wide, "Book now" demo under 24 px tall at two short sizes | Footer links at least 44 px wide. Step buttons 44 x 44, with the line drawn where it was. "Book now" gets an invisible 44 px tap area | Test "tap targets are at least 44 by 44" |
| 8 | Pause motion only in the hero | The same control is in the menu, on every page. One motion setting, so the two always agree | [menu-with-pause](phase-06/after/menu-with-pause-390.webp) |
| 9 | Phone: the case study picture started small under an empty screen | Under 768 px the picture runs edge to edge, starts at 90% and grows to full size as it scrolls in, without holding still | [case-opening-390](phase-06/after/case-opening-390.webp), [320 light](phase-06/after/case-opening-320-light.webp), [768](phase-06/after/case-opening-768.webp) |
| 10 | Phone: a large gap between the Capabilities picture and its text | Below 1024 px the picture's row is capped near its own shape, and the pair sits in the middle of the screen. Gap now 12 to 20 px | [capabilities](phase-06/after/capabilities-phone-tablet.webp) |
| 11 | The copper did not answer touch | A finger resting on the copper lights it softly (60% of the mouse effect). It settles when the finger lifts or the browser starts a scroll | Tests "a finger lights the copper", "with motion paused" |
| 12 | The homepage is 20 to 30 screens tall on phones | Not changed: it is the approved Capabilities story and projects | Note only |

## 2. Decisions and why

- **Height, not orientation.** Every new rule asks "is the screen short?" (`height < 32rem`, or under 50rem on laptops),
  never "is it a phone on its side?". A short desktop window gets the same help, and in-between sizes do not jump.
- **First screen, within reason.** On a phone on its side the name, headline and main button fit. On the narrowest ones
  (667 and 740 wide) the second button sits just below, which the brief allows. On a 320 x 568 phone held upright the
  buttons are still below the first screen: fitting them would mean shrinking the headline or cutting approved text.
- **Readability first, behind the letters only.** The name and headline sit on a shade in the page colour: 90% on the left,
  80% at the right edge, with soft top and bottom edges, and a little more behind the small identity line. Cream in light
  mode, near-black in dark mode, so each theme keeps its own look. The copper stays at full strength around the text:
  beside the short lines, at the right edge and below the buttons. It fades out behind the header. Below 1024 px the intro
  keeps the full-width band shade instead of the round desktop one. The cost: on the smallest phones (320 and 375 wide) the
  copper is subtle on the first screen. A lighter shade failed the contrast test (section 5).
- **Touch light without tracking.** Listeners are passive and cancel nothing. The light follows a finger only until the
  browser decides the gesture is a scroll (`pointercancel`), so nothing is tracked while the page moves. There are no React
  updates: it all runs inside the copper's own drawing loop, which stops when motion is paused or reduced.
- **Case study picture on phones.** It no longer holds still while it grows. Holding still is what left an empty screen
  above and below it on a narrow screen.
- **Desktop is untouched.** At 1440, 1920 and 2560, and on every case study, first screens differ by 0 to 0.7%, which is
  the copper moving between shots ([compare-desktop](phase-06/after/compare-desktop.webp),
  [case studies](phase-06/after/compare-desktop-case.webp)). The homepage at 1280 x 800 and 1024 x 768 changed on purpose
  (finding 5).

## 3. Before and after

| Picture | Before | After |
|---|---|---|
| First screen at all 18 sizes, homepage, dark | [before](phase-06/before/first-home-dark.webp) | [after](phase-06/after/first-home-dark.webp) |
| Same, light | [before](phase-06/before/first-home-light.webp) | [after](phase-06/after/first-home-light.webp) |
| A case study, dark | [before](phase-06/before/first-liquid-mirror-dark.webp) | [after](phase-06/after/first-liquid-mirror-dark.webp) |
| A case study, light | [before](phase-06/before/first-portfolio-2-light.webp) | [after](phase-06/after/first-portfolio-2-light.webp) |
| Menu | [before](phase-06/before/menus.webp) | [after](phase-06/after/menu-with-pause-390.webp) |

The full scroll-throughs from before are the `scroll-*` sheets in `before/`. Recordings are in section 5.

## 4. Re-audit (same 18 sizes, 6 pages, both themes: 216 loads)

| Check | Before | After |
|---|---|---|
| Sideways overflow | 0 | 0 |
| Anything off screen, clipped text, text under 12 px | 0 | 0 |
| Header share of the screen height, worst case | 21% | 15% |
| Controls under 44 px on touch sizes | 4 kinds, at 10 sizes | None. The "Book now" demo's visible box is still small at 2 sizes; its tap area is 44 px |

## 5. Verification

All on 2026-12-20, on the final code, with World of Warcraft running on the same computer.

| Check | Result |
|---|---|
| TypeScript | Clean |
| Lint, including the colour contrast check | Clean, 64 of 64 |
| Production build, with and without the preview flag | Both pass |
| Hidden page stays hidden without the flag | 1 passed |
| New responsive tests (`responsive.spec.ts`) | 25 per browser, all pass; the 2 touch tests run in Chromium only (they send touch through its DevTools protocol) |
| Hero text over the copper, worst pixel over 12 copper positions | 8 of 8 pass (phone, tablet, desktop, large; both themes). Also checked once at 600, 820 and 320 px: all pass, apart from a 320 px reading below the bottom of the screenshot, which the test reads as black |
| Complete run, three browsers, final code (after the review fixes) | **981 passed, 54 skipped, 0 failed** |
| Complete run before the review fixes | 977 passed, 50 skipped, 2 failed: Chromium, Projects section, from computer load (alone 9 of 9 pass; 4 repeats with 3 at once, 36 of 36) |

**The first complete run found 16 failures, 5 real causes, all fixed:**

1. **Hero contrast on phones.** The worst-pixel test found the copper's brightest highlights behind the small identity
   line (1.1:1) and the headline (2.1:1). The shade behind the name and headline went from 70% fading to 10%, to 90% fading
   to 80%, with extra shade in the identity line's band. Now at least 4.5:1 and 3:1. The copper stays at full strength
   above, beside and below the text ([after](phase-06/after/phone-hero-both-themes.webp)).
2. **Capabilities step buttons on phones.** Once the text moved up, it covered the widened buttons and took their taps.
   The buttons now sit above the text, and the text keeps 28 px clear on the right.
3. **Case study picture on phones.** It reached full size only when its top touched the top of the screen. Now it
   finishes growing as it reaches the middle of the screen.
4. **Narrowest phone on its side (667 x 375).** The main button sat 11 px below the edge. The intro there is 1 px smaller,
   with a smaller top gap.
5. **Tests that assumed the old design:** the menu's last control is now Pause motion; two Pause buttons exist (one in the
   closed menu), so tests pick the visible one; the phone case study picture no longer starts small.

**Recordings** (phone-sized Chromium, not a real phone), in [`phase-06/recordings/`](phase-06/recordings/):

| File | Shows |
|---|---|
| `phone-hero-and-touch.webm` | The phone hero, a finger drawn across the copper, the light settling, then a swipe scrolling the page |
| `phone-menu-pause.webm` | Opening the menu, pausing motion from it, closing it with Escape |
| `landscape-menu.webm` | A short phone on its side: the menu scrolling inside itself |
| `phone-case-opening.webm` | The case study picture growing to full size as it scrolls in |
| `phone-capabilities.webm` | The Capabilities story on a phone, picture and text together |

**Code review of the first Phase 06 commit (`ae99f58`), all fixed:**

| Issue | Fix |
|---|---|
| The extra shade behind the identity line had a fixed height, so a line that wraps on narrow phones could fall outside it | The extra shade is on the identity line itself and follows its height |
| The edge-to-edge case study picture used `100vw`, which counts a desktop scrollbar: a narrow desktop window (under 768 px, Windows scrollbars) scrolled sideways | It reaches the page edges by the gutter instead. At 700 px wide: no sideways scroll |
| On a tall, narrow window the phone picture's growth could divide by zero or a negative number and stay at 90% | A picture already in the middle of the first screen is simply full size |

Checking the first fix at more sizes found two more real problems, now fixed. The copper's top edge could pass behind the
header's name ("Robert Bicknell", 2.96:1 at 320 px), so the phone sweep now fades out behind the header. On tablets the
intro's round shade left its corners over the metal (1.7:1 at 768 px), so tablets now use the phones' full-width band.
The contrast test now runs at 768 px as well, so this cannot come back unnoticed.

## Self-review

Scores out of 10, from three points of view. Honest, not padded.

| Criterion | Recruiter | Senior developer | UI/UX designer | Note |
|---|---|---|---|---|
| First impression on a phone | 8 | 8 | 7 | Copper and name from the first screen. Behind the letters the copper is shaded for contrast, so on the smallest phones it is subtle |
| Readability | 9 | 9 | 9 | Every hero text passes its worst-pixel contrast in both themes |
| Phone on its side | 8 | 8 | 7 | Works and fits; the side-by-side layout is tidy rather than striking |
| Short laptops | 9 | 9 | 8 | Buttons now fit at 1280 x 600 to 1280 x 800 |
| Navigation and menu | 9 | 9 | 9 | Scrolls when short, Pause motion included, Escape and focus as before |
| Touch | 8 | 8 | 8 | 44 px targets; the finger light is subtle and never blocks a swipe |
| Case studies on phones | 8 | 8 | 8 | Edge-to-edge picture, no empty screen |
| Capabilities on phones | 8 | 8 | 7 | Picture and text together; the picture could still be larger on tall phones |
| Desktop unchanged | 10 | 10 | 10 | 0 to 0.7% pixel difference, which is the copper moving |
| Code and tests | – | 8 | – | Small, height-based rules, no new dependencies; 25 new tests per browser. No real-device test yet |

**Not fixed, deliberately:** the 320 x 568 buttons (section 7), and real-phone checks, which need hardware.

## 6. Files changed

| File | Change |
|---|---|
| `src/styles/design-system.css` | `short` variant; height limits on the hero, project and case study title sizes |
| `src/styles/site.css` | Hero on short screens, phone headline shade, phone hero glow, case study picture on phones |
| `src/styles/capabilities.css` | Picture and text together on phones, 44 px step buttons above the text, "Book now" tap area |
| `src/lib/copper-ribbons.ts` | Phone composition, finger light, `data-lit` for tests |
| `src/components/site/Hero.tsx` | Main and side groups, short-screen spacing |
| `src/components/site/SiteHeader.tsx`, `MobileMenu.tsx` | Slimmer header on short screens, scrolling menu, Pause motion in the menu |
| `src/components/site/CaseStudy.tsx` | Title and text side by side on short screens |
| `src/components/site/SiteFooter.tsx` | Links at least 44 px wide |
| `src/components/layout/Container.tsx` | Passes attributes through (needed for `data-hero-body`) |
| `tests/site/responsive.spec.ts` | New: 25 tests per browser |
| `tests/site/case-study.spec.ts`, `navigation-hero.spec.ts` (contrast now also at 768 px), `restore.spec.ts`, `travel.spec.ts` | Follow the new design: phone case picture, Pause in the menu |
| `src/components/site/CaseOpening.tsx` | On phones, full size at the middle of the screen |
| `docs/portfolio-2/phase-06.md`, `phase-06/`, `deferred.md` | This record |

## 7. Limits and what is still open

- **No real phone yet.** Finger scrolling feel, frame rate, the finger light, Safari's moving address bar and notches need
  a real iPhone and Android phone. Tracked in [deferred.md](deferred.md).
- **320 x 568 upright:** the buttons are below the first screen (section 2).
- **Safe areas:** the site does not use `viewport-fit=cover`, so browsers keep content clear of notches and rounded corners
  themselves. Nothing to adjust unless that changes.
- **Case study pictures** were not retaken: the pictures did not change, only how phones frame them.
