# The Copper Tide

**Status:** Robert chose A, Restrained (2026-12-21). Merged into `redesign/portfolio-2` as `c2ad493` (branch commits `a1aa3de`, `6a9032b`). On the merged branch: wave, theme, opening, travel, restore and navigation tests 407 passed. Not pushed.
**Safe point to return to:** `38b0a7b` (`redesign/portfolio-2-before-tide`).

The theme change as a wave. It starts at the theme button, and the new theme spreads behind an organic edge lit by a thin line of copper. For a moment both themes are on screen together.

## The two versions tried

| | A, Restrained | B, Flowing |
|---|---|---|
| Length | 600 ms | 720 ms |
| Shape | Leans towards the far side of the screen, one soft S along its front | The same, more pronounced, and the S travels along the front as it moves |
| Copper edge | 2.5 px | 4.5 px |

**Chosen: A.** B and the `?tide=` switch used to compare them are removed. B's numbers are kept here and in the `tide-b-*` clips as a record.

## Choreography

| Time (A) | What happens |
|---|---|
| 0 ms | A small disc of the new theme, ringed in copper, appears round the button |
| 0 to 250 ms | The wave grows slowly round the button |
| 250 to 500 ms | It crosses the screen, its S-curve leading |
| 500 to 600 ms | It leaves the far corner; the copper fades out over the last 30% |

B followed the same stages over 720 ms.

**The two directions differ:**

- **Into light:** the edge is the bright copper of the dark theme, like light coming in, and the S bends one way.
- **Into shadow:** the edge is the deeper copper of the light theme, and the S bends the other way.

## How it is built

It shapes the theme change's existing view transition; it adds no new system.

| Part | File |
|---|---|
| Wave shape, timing, ending early | `src/lib/copper-tide.ts` |
| When to play it, and the fallbacks | `src/lib/theme.ts` (`setThemePref`) |
| The button passes itself as the starting point | `src/components/ui/theme-toggle.tsx` |
| The copper edge element | `src/components/motion/CopperTideEdge.tsx` |
| Styles | `src/styles/copper-tide.css` |

- **The browser keeps a picture of the old page.** The theme changes underneath, once, in the real page. The live new page shows through a shape that grows from the button.
- **The shape** is a smooth closed curve of 24 points, worked out once per press from the button's place and the screen size, then animated as a clip path. It is sized to clear every edge of the screen at the end.
- **The copper edge** is one hidden element that exists only in the new picture. It is shown through a thin band that follows the wave.
- **No library, no new canvas or WebGL, no copy of the page, no work per frame in JavaScript.**

## When it plays

| Situation | What happens |
|---|---|
| A press that changes what you see | The wave |
| A press that changes nothing visible (System when the OS already matches) | The setting changes, with no transition |
| Reduced motion or Pause motion | The theme changes at once |
| No view transitions in the browser | The theme changes at once |
| View transitions, but a shaped animation fails | The approved cross-fade. If one fails after another started, that one is stopped first and the copper edge stays hidden. Firefox ends a fade added this late at once, so there the theme simply changes |
| The OS switches between light and dark | The theme changes at once, as before |
| First load | Unchanged: the head script sets the theme before the first frame |

## Ending early

The latest choice always wins. A running wave ends at once, in the theme it was bringing in, when:

- the button is pressed again
- Pause motion is pressed, or reduced motion is switched on
- the window is resized or the screen turned
- the visitor leaves the page (a link, Back, Forward)

Each wave clears its own animations at the end. Otherwise they would linger on the page and catch the next transition.

## Kept as it was

Scroll position, focus, typed form text, the open menu, the Capabilities step: the page itself never reloads or re-renders. The copper keeps its one renderer and worker and carries on in the new colors.

**Firefox** moved the page by up to 128 px as any theme transition started, the old fade included. The theme change now puts it back. What remains is about 7 px, which looks like Firefox keeping the same content in view.

## Speed

Measured on this computer, 2026-12-21. Chrome, three presses each, frames during the first 1.1 s:

| | Old fade | A | B |
|---|---|---|---|
| Desktop, longest frame gap | 42 to 54 ms | 50 to 108 ms | 46 to 58 ms |
| Desktop, press to response | 40 to 88 ms | 40 to 88 ms | 56 to 64 ms |
| Phone size, processor slowed 4 times, longest gap | 221 to 258 ms | 213 to 246 ms | 225 to 238 ms |
| Phone size slowed, press to response | 144 to 200 ms | 152 to 192 ms | 144 to 160 ms |

The wave costs about what the fade did. On a slow phone the pause comes from the page recoloring itself, which both share.

Homepage loading, Lighthouse:

| | Phone | Desktop |
|---|---|---|
| Score | 98, 97 (then 98, 93, 95) | 100, 100 |
| Largest content | 1.2 s | 0.3 s |
| Blocking time | 140 to 318 ms | 0 ms |
| Layout shift | 0 | 0 |
| Accessibility | 100 | 100 |

**Not a fair reading yet:** World of Warcraft, Discord and OneDrive syncing were running, and the graphics card was 69% busy. These phone numbers must be measured again on a quiet computer (Phase 8F, `deferred.md`). The wave adds about 3 KB of script, which runs only on a press.

## Clips

In `copper-tide/`, all `.webm`, recorded in real time from Chrome's own screen feed. Each scene plays at full speed, then again at half speed.

| Clip | Scenes |
|---|---|
| `tide-a-desktop`, `tide-b-desktop` | Hero into light, hero into shadow, Projects, Capabilities, a case study |
| `tide-a-phone`, `tide-b-phone` | From the theme button in the open menu, both directions |
| `tide-a-phone-landscape` | Sideways phone, both directions |
| `tide-behaviour` | Real time only: five quick presses, a press with reduced motion, opening a project during a wave |

The feed sends about 40 to 50 frames a second, with one pause of about 125 ms at the press, while the page recolors.

## Checks after the independent review (2026-12-21)

The review of `4068dd8` approved the Tide (9.4/10) and asked for three checks.

**1. A wave that fails part-way.** This found a real gap. If the shape started and the copper edge then failed, the shape kept running, the full-screen copper picture behind the edge lost its band, and no cross-fade played: the browser ended the transition after about 35 ms.

- **Fixed** in `src/lib/copper-tide.ts` (`fade`) and `src/styles/copper-tide.css` (`data-tide-fade`).
- What started is stopped, the edge's picture is hidden, and the cross-fade is played from the script with motion.css's length and easing. The browser takes no new style animations once a transition runs. If even that fails, the transition is skipped.
- **Test:** a wave that half fails leaves only the approved cross-fade. It failed on the old code.

**2. The copper's colours inside the new theme.** No change needed.

- The new theme's picture is live, so the copper shows whatever the worker last drew.
- In 12 presses (desktop, and a phone-sized window with the processor slowed 4 times, both directions), the worker redrew in the new colours 1 to 10 ms before the new picture first appeared.
- [`copper-tide/tide-copper-colours.png`](copper-tide/tide-copper-colours.png) shows both directions paused at 45%: the copper inside the wave is already in the new theme's colours.

**3. With the copper's recovery and restored pages** (Phase 8E). No change needed.

- A worker that stalls before drawing: the opening plays and ends normally, the copper moves to the page after its time limit, and a wave afterwards plays once, recolours the copper and leaves nothing behind.
- Restored pages left during a wave or during the opening come back clean (`tests/site/restore.spec.ts`).

**4. Final speed on a quiet computer:** Stage 8F (`deferred.md`).

## Comparison and recommendation

| | A, Restrained | B, Flowing |
|---|---|---|
| Cinematic impact | Clean and quick | Richer: the curve moves and the edge is stronger |
| Fit with the site | Close to the hero ribbons' edges | Closest: moves like a ribbon |
| Responsiveness | 600 ms: the page is fully yours sooner | 720 ms |
| Accessibility | The same | The same |
| Speed | The same | The same |
| Complexity | The same code, different numbers | The same code, different numbers |

**Recommended, and chosen by Robert: A, Restrained.** A theme change is a control people may use several times in a visit, so the quicker version wears better. At this speed most of B's extra movement is hard to see.

## Checked

| Check | Result |
|---|---|
| `tests/site/copper-tide.spec.ts`, three browsers, run twice after B was removed | 68 passed, 4 skipped on purpose (the copper worker check runs in Chrome) |
| Theme, restore and travel tests, after B was removed | All passed |
| Homepage, navigation, layout, restore, opening, theme, travel, Capabilities, motion and no-script tests | 569 passed |
| One timing test without scripts | Failed once while three test groups shared the computer. Passed 6 of 6 repeated alone |
| Frames looked at | Desktop hero both ways, Projects, Capabilities, Contact, a case study, phone with the menu open, sideways phone, tablet |
| Firefox and Safari's engine | Both play the shaped wave |
| Types and lint | Clean |

**Not done yet:** a real phone, and speed on a quiet computer.
