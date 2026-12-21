# The Copper Reveal

**Status:** Robert chose **A, Forged** on 2026-12-21. Merged into `redesign/portfolio-2` on 2026-12-21 with Robert's approval (merge `b8101d3`, built on `experiment/copper-reveal`).
**Safe point to return to:** `becab2d` (`redesign/portfolio-2-before-reveal`).

An opening for the first visit. Light uncovers the RB logo as metal, crosses it, and becomes the copper that uncovers the homepage.

## Two versions, and the choice

| | A, Forged | B, Flowing |
|---|---|---|
| Logo and light | The same | The same |
| Copper | A line of light cuts the screen through the logo. Two narrow copper edges pull it apart | One broad ribbon crosses the screen and carries the logo away |
| Character | Precise, engineered | Organic, closest to the hero |
| Turned by | 20 degrees | 32 degrees |

Robert chose A. B and the `?reveal=` switch used to compare them are gone. B's clips stay below as the record of the comparison.

To see it again: open the homepage in a new tab.

## Storyboard

Robert asked for it slower and more cinematic on 2026-12-21: every timing was stretched by 1.5, from 1.2 to 1.8 seconds.

| Time | What happens |
|---|---|
| 0 to 300 ms | The page's own background, with a faint reflection in the middle |
| 240 to 1,020 ms | A narrow light passes from left to right and uncovers the logo |
| 780 to 1,410 ms | A broader light crosses the finished metal. The logo grows by 3.5% from 300 ms to the end |
| 960 to 1,800 ms | The light runs out of the logo and cuts the screen. Copper edges draw it open from 1,140 ms |
| From 1,080 ms | The hero's own entrance, a little closer together, as the copper uncovers it |
| 1,800 ms | The layer is gone |

## How it is built

| Part | File |
|---|---|
| When it plays and how it ends | `src/lib/reveal-script.ts` |
| Movement, themes and the hero's timing | `src/styles/copper-reveal.css` |
| The layer: logo, light, cover, ribbon | `src/components/site/CopperReveal.tsx` |
| The logo's shapes, now shared | `src/components/site/BrandMark.tsx` |

- **Nothing new to download:** the logo is the approved one, the ribbon is drawn from the site's copper colors. No picture, library, second WebGL canvas or client component.
- **Only position, size and transparency move**, so the browser can run it apart from the page's own work.
- **The homepage is always there underneath.** The layer is hidden unless the script switches it on.

## Themes

The background, light and copper come from the theme that is already set before the first frame.

- **Obsidian:** a pale metal R, a warm reflection under the logo.
- **Ivory and Copper:** a dark metal R, deeper copper, and soft shadows in place of glow.

## When it plays

It plays on the first page opened in a tab, if that page is the homepage. It does not play:

- after a refresh, Back or Forward, or on any later visit home in that tab
- when the visit started on a case study
- when the link points to a section, such as `/preview#contact`
- with reduced motion or Pause motion
- when the browser blocks storage, because it could not remember having played
- in a tab opened in the background
- without JavaScript, or in Windows high contrast mode

## Getting out of the way

- A press, key, wheel, touch, scroll or focus ends it at once. A press also reaches the page underneath, so nothing has to be pressed twice.
- Screen readers never hear it, and it holds nothing that takes the focus.
- No skip button: any input already skips it, and it is over in 1.8 seconds.
- Three separate ways to end: the stylesheet hides it, the script removes it, and a 5 second limit removes it if both fail.

## Fixed along the way

On a short window (1280 by 720) the row that holds Pause motion lay over the lower half of **Explore My Work** and took its presses. This was already so before the reveal. Now only the button itself takes presses. Guard: `tests/site/responsive.spec.ts`.

## Speed

Lighthouse 13.9.0, three runs each, on this computer, 2026-12-21. Measured with both versions in place, at the first speed of 1.2 seconds.

| | No reveal | A | B | Phase 7 |
|---|---|---|---|---|
| Phone score | 99, 98, 100 | 100, 99, 99 | 100, 100, 99 | 100 |
| Phone largest content | 1.2 s | 1.2 s | 1.2 s | 1.2 s |
| Phone blocking time | 84 to 144 ms | 28 to 120 ms | 30 to 94 ms | 50 ms |
| Phone Speed Index | 1.8 s | 2.4 to 2.6 s | 2.4 to 2.5 s | |
| Desktop score | 100 | 100 | 100 | 100 |
| Desktop Speed Index | 0.6 s | 0.9 s | 0.9 s | |
| Layout shift | 0 | 0 | 0 | |

Speed Index measures how soon the finished page can be seen, so an opening always costs some of it. The page weight grows by about 3 KB compressed.

Smoothness in real time, Chrome, three first visits each, at 1.2 seconds:

- **Desktop:** about 280 frames in 1.25 s on a fast screen, with one gap of about 50 ms at the start. The very first launch of the test browser was worse: one 567 ms gap.
- **Phone size with the processor slowed four times:** the page's own start-up causes gaps of 170 to 325 ms. These were counted on the page's main thread. The reveal is built to move apart from that, but this has not been checked on a real phone.
- **The live copper** was ready about 0.13 s after the reveal began on desktop, and 0.8 to 0.9 s on the slowed phone size. If it is later, its still glow shows, as it does without the reveal.

## Clips

In `copper-reveal/`, all `.webm`:

- **Forged, the chosen one:** `a-forged-dark`, `a-forged-light`, `a-forged-phone-dark`
- **Flowing, for the record:** `b-flowing-dark`, `b-flowing-light`, `b-flowing-phone-dark`

Each plays at full speed, then again at a third of the speed. The Forged clips were recorded again at 1.8 seconds; the Flowing ones are at the first speed, 1.2 seconds. They were photographed frame by frame at 60 frames a second, so they show the design, not how smoothly a given device plays it. The hero's live copper is held still in them.

## Comparison and recommendation

| | A, Forged | B, Flowing |
|---|---|---|
| Cinematic impact | Sharp and quick. Strong at the moment of the cut | Stronger: one large gesture |
| Fit with the hero | Good. The straight cut is new to the site | Best: the same kind of ribbon as the hero |
| Reading the page | The middle shows first, so the headline opens from its right-hand end | The headline appears first, left to right |
| Accessibility | The same | The same |
| Speed | The same | The same |
| Complexity | Two covers and a line of light | One cover |

I recommended B, for its fit with the hero and its simplicity. **Robert chose A, Forged.**

## Forged alone

Measured again after B was removed, three runs each, at 1.2 seconds:

| | Phone | Desktop |
|---|---|---|
| Score | 100, 99, 99 | 100, 100, 100 |
| Largest content | 1.2 s | 0.3 s |
| Blocking time | 37 to 96 ms | 0 ms |
| Speed Index | 2.3 s | 0.8 s |
| Layout shift | 0 | 0 |
| Accessibility | 100 | 100 |

**At 1.8 seconds**, two runs each: phone 99 and 100, desktop 100 and 100. Largest content is unchanged (1.2 s phone, 0.3 s desktop), blocking time 38 to 112 ms on phone and 0 on desktop, no layout shift, accessibility 100. Speed Index rises to 2.6 to 2.8 s on phone and 0.9 s on desktop.

Phase 7's targets still hold: phone 90 or more, desktop 95 or more, largest content within 2.5 s, blocking time within 200 ms, layout shift within 0.1.

## Checked

| Check | Result |
|---|---|
| Reveal tests, three browsers | All pass: first visit in both themes; no replay after refresh, case study, Back or a section link; skipped with reduced motion, Pause motion or blocked storage; Escape, Tab, the wheel and switching motion off end it; a press reaches the page; leaving during it; an animation that never ends; failed hydration; no JavaScript; silent for screen readers |
| Homepage, navigation, layout, motion, no-script, restore and capability tests | 530 passed, 57 skipped on purpose |
| One layout check in Firefox | Timed out loading the page once while three test groups shared the computer. Passed 27 out of 27 when repeated |
| Frames looked at | Phone, sideways phone, tablet, laptop, 1920 by 1080, both themes |
| Types and lint | Clean |

**Not done yet:** a real phone (`deferred.md`), and the full test suite and Lighthouse on the other pages, which come with Phase 8F.

## Next

A real phone check, and the full checks in Phase 8F.

## Checked after slowing it down

- Reveal, homepage and navigation tests: 229 passed, 35 skipped on purpose.
- Travel, restore, motion and no-script tests: 189 passed, 18 skipped on purpose.
- One travel test failed three times against one server run, then passed 4 of 4 on the build before the change and 6 of 6 on a fresh build with it. Its cause was not found. Watch for it in Phase 8F.
- Frames and new clips looked at in both themes, desktop and phone.
