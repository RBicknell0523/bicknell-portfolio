# Phase 07 — Performance, accessibility and technical quality

**Status:** Stage 7A approved 2026-12-21 (independent review 9.5/10). All stages done (sections 5 to 7). Robert checked the redesign on a real phone the same day: "It all looks good".

**Baseline:** `3ae5da3` (Phase 06, approved 9.2/10). Nothing in the site was changed in Stage 7A.

## 1. Test setup

| Item | Value |
|---|---|
| Lighthouse | 13.9.0, command line |
| Browser | Chrome 159.0.8154.112, without a window (`--headless=new`), started by Lighthouse |
| Computer | AMD Ryzen 9 7900X3D (12 cores), 31 GB memory, NVIDIA RTX 4070 Ti SUPER, 2560 x 1440 at 240 Hz |
| System | Windows 11 Home 10.0.26200 |
| Load during the formal runs | World of Warcraft closed. Battle.net still in the tray, one idle Chrome window open. Processor 3 to 9% |
| Build | `next build` with `ENABLE_DESIGN_PREVIEW`, served by `next start` on port 3100. Same as the test suite |
| Phone settings | Lighthouse default: simulated slow 4G (150 ms round trip, 1.6 Mbps), processor 4 times slower, 412 x 823 screen |
| Desktop settings | Lighthouse desktop preset: 40 ms round trip, 10 Mbps, no processor slow-down, 1350 x 940 |
| Cache | Cold: Lighthouse clears it before each run |
| Theme | Light (the browser's default). Dark was not run in Lighthouse: the theme changes colours only, not what loads |
| Motion | On. WebGL works (NVIDIA through ANGLE, Direct3D 11) |
| Pages | Homepage `/preview` and the Dark Horde case study. Robert chose this smaller set over all six pages (2026-12-21). The other four case studies share the same code and layout, and have no copper |
| Runs | 3 per setup, median reported, all runs listed |

**Lab, not field.** These are lab measurements on one fast computer. There is no real-visitor data: the preview is hidden and has no analytics. INP (response to taps and clicks) can't be measured by Lighthouse without interaction. Blocking time is the closest lab stand-in.

## 2. Baseline results

| Page | Device | Speed score | Main content (LCP) | Blocking time (TBT) | Layout shift | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|---|---|---|
| Homepage | Phone | **77** (77, 77, 78) | 1.2 s | **1,090 ms** (1,010 to 1,150) | 0 | 100 | 100 | 63 |
| Homepage | Desktop | **88** (87 to 89) | 0.3 s | **290 ms** (290 to 320) | 0 | 100 | 100 | 63 |
| Dark Horde | Phone | 100 (all 3) | 1.6 s | 30 ms (10 to 50) | 0 | 100 | 100 | 63 |
| Dark Horde | Desktop | 100 (all 3) | 0.5 s | 0 ms | 0 | 100 | 100 | 63 |

- **Targets met:** LCP, layout shift, accessibility and best practices everywhere. Speed score on the case study.
- **Targets missed:** homepage speed score (phone 77 against 90, desktop 88 against 95) and homepage blocking time (phone 1,090 ms and desktop 290 ms, against 200 ms).
- **SEO 63 is on purpose.** The hidden `/preview` pages tell search engines not to index them. The only failing check is "page is blocked from indexing". It goes away when the redesign replaces `/` (Phase 8).
- **An earlier run with the game open** gave a phone score of 71 and 2,290 ms blocking time. The quiet computer halved the blocking time, which is why the formal runs waited for it.

**Copper, in a normal Chrome window (not Lighthouse), 600 frames each, motion on, after 8 seconds:**

| Size | Copper frames a second | Browser frame time, median / 95th / worst | Detail level | Canvas pixels | Memory |
|---|---|---|---|---|---|
| Desktop 1440 x 900 | 80 (cap 90; the 240 Hz screen gives every third frame) | 4.2 / 4.3 / 4.4 ms | Full | 1169 x 900 | 7 MB |
| Desktop 2560 x 1440 | 80 | 4.2 / 4.3 / 4.3 ms | Full | 2087 x 1345 | 6 MB |
| Phone 390 x 844, 3x pixels | 40 (cap 45) | 4.2 / 4.3 / 4.3 ms | Full | 780 x 1682 (capped at 2x) | 7 MB |

No dropped frames on this computer. A fast desktop graphics card says little about phones: the real-phone checks in section 4 cover that.

**What each page downloads (first visit, Chrome, everything scrolled through):** [downloads.json](phase-07/baseline/downloads.json)

| Item | Homepage | Case studies |
|---|---|---|
| Scripts (compressed) | 180 KB | 162 KB |
| Fonts | 125 KB | 125 KB |
| Page HTML (compressed) | 75 KB | 60 to 62 KB |
| Images, first screen | 112 to 135 KB | 48 to 126 KB |
| Images, whole page | 375 KB desktop, 607 KB phone | 160 to 543 KB |

## 3. Findings

Measured problems first, then smaller ones, then things checked and left alone.

| # | Issue | Where | Measurement | Cause | Expected gain | Work | Look-and-feel risk | Recommendation |
|---|---|---|---|---|---|---|---|---|
| F1 | **The copper's start-up freezes the page** | Homepage, every device | One 341 ms task right after load (traced, quiet computer). Lighthouse counts it 4 times on a phone: almost all of the 1,090 ms. Desktop: 290 of 290 ms | Asking the browser for a WebGL canvas (`getContext`) blocks the page while graphics start: about 250 ms on this page, even on an RTX 4070 Ti SUPER. The shader is not the slow part (it already compiles in the background). The power setting makes no difference (tested) | Large. Estimate, not measured: phone blocking time about 1,090 to under 200 ms, and a score near the case study's | Medium to high | Low: same shader, same look | **Do it (7B).** Draw the copper in a background worker (`OffscreenCanvas`). Tested: the page never paused more than 7 ms while the worker set up graphics. Browsers without it keep today's code |
| F2 | No still-picture fallback for devices too slow at the lowest detail | Homepage, slow devices | Not measured: read from the code | The quality system steps down to its lowest level and keeps animating however slow it is | Unknown: depends on the device | Low | Low: only on devices that can't keep up | **Do it (7B)**, as the brief allows: after a long slow spell at the lowest level, hold a still frame. Report how it was tested |
| F3 | Copper fallback pictures larger than shown | Homepage, phone and small screens | Lighthouse: 46 KB extra across 3 ribbon pictures (1920 wide, shown about 905 to 1041 wide) | One 1920-wide file for every screen | Small: 46 KB on phones only | Low | Low, if smaller copies are made from the same source | **Do it (7B)**, checking picture quality side by side |
| F4 | One project thumbnail downloads a bigger size than it shows | Homepage, Projects | Lighthouse: 14 KB (384 wide, shown 256) | The `sizes` value doesn't match the phone layout | Small | Low | None | **Do it (7B)** if the `sizes` fix is clean |
| F5 | CSS sent twice in each page | Every page | 108 KB of CSS appears both as styles and inside React's page data. About 15 KB extra compressed | A known limitation of `experimental.inlineCss`, stated in this Next.js version's own documentation | Small | Low (one setting) | None | **Measure, then decide (7B):** build once without `inlineCss`, 3 runs each, keep whichever is faster. The setting avoids a render-blocking request, so removing it may not help |
| F6 | Unused and older-browser script | Every page | Lighthouse: 53 KB unused, 14 KB of polyfills | Next.js and React's own shared code | Small | High: framework code | None | **Leave.** Not our code. Revisit only if Next.js offers a setting |
| F7 | Dependency warnings | Build tools | `npm audit`: 24 in all (2 critical, 11 high), 2 in packages the site ships (`source-map-js`, `baseline-browser-mapping`: both build-time) | Old versions of indirect packages | Security hygiene | Low | None | **Do it (7E):** `npm audit fix`, never `--force`, then the full suite |
| F8 | Unused template code | Codebase | `integrations.config.tsx`, `ui/form.tsx` and `react-hook-form` (from `deferred.md`) | Left from the template | Tidiness, smaller install | Low | None | **Do it (7E)** after confirming nothing imports them |

**Checked and fine:**

- **Main content appears fast:** 1.2 s phone and 0.3 s desktop on the homepage, with no layout shift. The headline is the main content and doesn't wait for the copper.
- **Copper lifecycle:** it already pauses off screen and in hidden tabs, adjusts its resolution to the device (capped at 2x pixels), recovers from lost graphics, and removes its listeners when it stops.
- **Case studies:** 100 on phone and desktop.

## 4. Proposed plan, in order

**7B — Speed** (main target: homepage blocking time)

1. Move the copper's drawing into a background worker (F1). Same picture, same pointer and touch response, same pause behaviour. Keep a direct fallback for browsers without `OffscreenCanvas` in a worker.
2. Still-picture fallback for devices that can't keep up at the lowest detail (F2).
3. Smaller copper fallback pictures and the thumbnail `sizes` fix (F3, F4).
4. Measure `inlineCss` on and off, and keep the faster one (F5).
5. Re-measure after each change. Report the score honestly, even if it stays under 90.

**Not proposed:** starting the copper later (for example after 5 seconds). That would hide the freeze from Lighthouse without removing it, and a visitor tapping at that moment would still feel it.

**Mobile copper on small phones (brief section 8):** look again after step 1. The current balance came from measured contrast, so it stays unless a change keeps every contrast test passing.

**7C — Accessibility**

- Fix the hero contrast test: it reads pixels below the bottom of the screenshot as black. Add 667 x 375, 844 x 390, 1280 x 600 and tablet widths. Measure gradient text by its real rendered colours.
- Check the landscape hero paragraph by measurement first.
- Keyboard pass on every page. NVDA if it's installed, otherwise a checklist for Robert. VoiceOver and TalkBack need his phones.

**7D — Browsers and devices:** installed Chrome, Edge and Firefox if present, plus Playwright's three engines (listed separately). A checklist for Robert's iPhone and Android phone.

**7E — Security and code:** contact form review, security headers, a content security policy (report-only first, hash-based so the pages stay static), dependency fixes, and template clean-up.

**7F — Final checks:** the same smaller Lighthouse set on a quiet computer, the full three-browser suite, before and after screenshots (including the open mobile menu Phase 6 missed), and the handoff.

**Quiet computer needed twice more:** once at the end of 7B (about 10 minutes) and once in 7F (about 10 to 12 minutes).

## 5. Stage 7B results

**Approved 2026-12-21** (independent review 9.5/10). Same build type, computer, Lighthouse version and settings as the
baseline, on a quiet computer, three runs each, median shown.

### Before and after (lab)

| Measure | Baseline | After 7B | Change | Target met |
|---|---|---|---|---|
| Homepage phone, speed score | 77 | **100** (100, 100, 100) | +23 | Yes (90) |
| Homepage desktop, speed score | 88 | **100** (100, 100, 100) | +12 | Yes (95) |
| Homepage phone, blocking time (TBT) | 1,090 ms | **20 ms** (20, 20, 80) | -1,070 ms | Yes (200) |
| Homepage desktop, blocking time | 290 ms | **0 ms** | -290 ms | Yes |
| Homepage phone, main content (LCP) | 1.2 s | 1.2 s | none | Yes (2.5 s) |
| Layout shift (CLS), all pages | 0 | 0 | none | Yes (0.1) |
| Dark Horde phone / desktop | 100 / 100 | 100 / 100 (LCP 1.6 s / 0.5 s) | none | Yes |
| Homepage phone, dark theme (one run) | not run | 100, TBT 50 ms | | Yes |
| Homepage phone, page main-thread work | 3.3 s | 1.5 s | -1.8 s | |
| Homepage phone, script running time | 1.9 s | 0.2 s | -1.7 s | |
| Homepage phone, script download | 180 KB | 182 KB | +2 KB (worker start-up code) | |
| Homepage phone, image download (Lighthouse load) | 264 KB | 231 KB | -33 KB | |
| Projects pictures, whole page on a 390 px phone at 3x | 607 KB | 570 KB | -37 KB | |
| Copper, real window, frames a second | 80 desktop, 40 phone | unchanged (same frame caps) | none | |
| Accessibility / best practices | 100 / 100 | 100 / 100 | none | Yes |

SEO stays 63 on purpose (hidden pages ask not to be indexed, section 2).

**Lab, not field.** These come from one fast computer with simulated phone settings. There is still no real-visitor data:
the preview is hidden and has no analytics.

**The copper is drawn in the worker during these runs.** The hero reports where it draws (`data-renderer`), and a traced
run shows the 349 ms graphics set-up on the worker's thread, with no task over 83 ms on the page's thread.

### Real responsiveness while the copper starts (F1, brief section 5)

A simulated phone (390 x 844, processor 4 times slower), Chrome with a window, each action made the moment the page has
loaded, five fresh loads each. "Fresh browser" starts Chrome anew for every load, like Lighthouse; graphics set-up is
slowest then. Data: [responsiveness-*.json](phase-07/7b/).

| Measure, fresh browser | Before (copper on the page) | After (worker) |
|---|---|---|
| Longest page task after load, nothing pressed | 159 to 176 ms | **59 to 70 ms** |
| Copper task during an action | 119 to 137 ms, in every action | **none** |
| Open the menu, time to next paint | 72 ms | 72 ms |
| Switch theme | 88 ms | 88 ms |
| Pause motion | 56 ms | 64 ms |
| Explore My Work button | 144 ms | 152 ms |
| Open a case study (press to new page) | 700 ms | **442 ms** |
| Scroll (until the page sees it) | 692 ms | 684 ms |
| Copper ready after load (worker start, measured apart) | 572 to 591 ms | 498 to 607 ms |

The freeze is gone from the page. The actions themselves (menu, theme) take about as long as before: their time is their
own work, which the copper never caused. With the browser already warm (graphics set up by an earlier page), neither
version showed a large freeze, which is why Lighthouse, a fresh browser every run, showed it most.

### F1: copper drawn in a worker

| Part | Where | What it does |
|---|---|---|
| `src/lib/copper-engine.ts` | Worker or page | The shader (unchanged, moved), timing, pointer easing, detail levels, still frame, lost context. No page access |
| `src/lib/copper.worker.ts` | Worker | Receives the canvas, starts the engine, passes on changes, reports ready |
| `src/lib/copper-ribbons.ts` | Page | Measures the canvas; watches size, visibility, tab, theme and pointer; sends only changes; picks where to draw and handles failures |

- **One drawing, two places.** The worker and the page fallback run the same engine, so there's one shader and one animation.
- **Messages.** Changes only. Pointer moves are combined into at most one message a frame (and the canvas position is
  read then, once). No message goes back each frame: tests read frame counts from the worker directly.
- **Clean-up.** Leaving the page ends the worker at once (`terminate`), which frees its graphics memory. The page fallback
  gives its graphics context back on clean-up.
- **Fallbacks, each on a fresh canvas** (a canvas given to a worker can't be used on the page again): no worker canvas in
  the browser; no WebGL in the worker; the worker script fails to load; an error while drawing; a worker that never
  answers (10 s); a context lost and not given back (5 s). Then the page draws it. If that fails too, the static glow
  stays. The canvas only fades in after a frame is drawn.
- **Back and Forward:** the worker is kept with the page in the browser's cache and carries on drawing (tested).
- **Visual check:** with reduced motion both versions draw the same still frame, so they were compared pixel by pixel:
  desktop identical (largest difference 1 level of 255), phone 0.002% of pixels (a few dots).
  [Phone, dark](phase-07/7b/copper-before-after-phone-dark.webp), [desktop, light](phase-07/7b/copper-before-after-desktop-light.webp).

**Browsers:** Chrome and Firefox draw in the worker. Playwright's WebKit on Windows has no worker canvas and draws on the
page, as before. Safari 17 and later on Apple devices support worker canvases; not checked on a real device yet (7D checklist).

**Build note:** the server build also copies the worker's source file to `/_next/static/media/`. Nothing loads it (the
browser runs the bundled worker), and the repository is public anyway. Left as it is.

**Tests.** Tests can't hook WebGL inside a worker from the page, so hooks are now put in front of the worker's real script
as the browser downloads it (`beforeCopper` in `tests/helpers.ts`), and results are read in the worker. The same checks
run on both paths: moving, pausing, the mouse light, off-screen stop, reduced motion, colour in transparent pixels,
context loss. Seven new tests cover the fallbacks and Back/Forward. Nothing was mocked: the tests read the real drawing.

### F2: still frame on a device that can't keep up

| Rule | Value | Why |
|---|---|---|
| Too slow | A frame over 66 ms (under 15 a second) | Below that, motion reads as stutter |
| Only at | The lowest detail | Lowering detail comes first |
| How long | At least half of each of two 6-second windows in a row (about 12 s) | Start-up spikes and short busy spells never qualify |
| Starts again | On a new detail level, and whenever drawing stops (paused, off screen, hidden tab) | So an interruption never counts |
| Still picture | Full detail, one frame; still follows theme changes | Looks like the paused copper |
| Tries again | After 30 s, 2 min, 10 min; then stays still for the visit | No flicking between moving and still |

Tested with the copper's own clock: a long slow spell goes still, follows a theme change, stays still through pause and
play, and moves again at the retry; a 400 ms hiccup every 20 frames and a 60-frame slow spell don't. The existing
busy-computer test now uses 55 ms frames (slow but usable) to step down, instead of 80 ms, which is now "can't keep up".

### F3, F4: pictures

- **Projects copper pictures:** measured at 1.3 to 1.5 times the screen width on phones; `sizes` said 2 times. Now 1.5,
  with new 1280-wide copies (13 to 14 KB each, same AVIF settings as the others). A 3x phone gets the 1920 file instead of
  the 3840 one. No visible change: the file chosen is still wider than shown.
- **Project front screens:** `sizes` from measured widths, with the missing tablet value. The Lighthouse phone now gets the
  256-wide lesson panel instead of 384.
- **Left:** from 1024 px the main project screens' width follows the window height, which `sizes` can't express; 74vw is
  an upper bound, 15 to 25% more pixels than shown on most desktops. Lighthouse doesn't flag it.

### F5: `inlineCss` on or off

| Three runs each | On (kept) | Off |
|---|---|---|
| Homepage phone LCP | 1.2 s | 1.1 s |
| Homepage phone, page HTML / total | 76 / 655 KB | 31 / 633 KB |
| Dark Horde phone LCP | **1.6 s** | **1.9 s** (2.6, 1.9, 1.9) |
| Desktop | 100, 0.3 s | 100, 0.3 s |

Mixed: the homepage gains 0.1 s, the case studies lose 0.3 s. As the brief asks for a mixed result, the setting stays on.
Off, the CSS would also cache between pages; worth another look at the next Next.js upgrade.

### F6

Accepted, as approved: about 67 KB of unused or older-browser code inside Next.js and React's shared chunks.

## 6. Stages 7C to 7E results

**Testing was kept light at Robert's request** ("reliably functional, not industry test ready"): one check per change and
one full run at the end. What was skipped is listed in section 7.

### 7C: accessibility

| Found | Fix |
|---|---|
| The copper word fell to 2.1 to 2.9 contrast (3 needed) where copper ran behind it: light theme at most sizes, dark on a very large screen | A soft shade in the page colour behind that line only. On desktop its edges thin out slowly, so the copper melts away beside the word |
| Short laptop (1280 x 600): header links 3.9 and 4.2, hero paragraph 3.9 (4.5 needed) | The copper fades out under the header, and the paragraph's shade is fuller, on short laptops only |
| Capabilities, phone, keyboard: the first project link got focus while its step was faded out | Focusing a link now always brings its step to rest |

**The contrast test was too kind, so it was corrected:**

- It read pixels outside the screenshot as black. It now measures only what is on screen.
- It averaged two of the copper word's colours. The sheen sweeps all four over every letter, so the worst one now counts.
- It gained a small phone, two phones on their side and a short laptop: 8 sizes, both themes.

**Keyboard:** every stop on the homepage (desktop and phone) and on Dark Horde has a visible focus ring.

Pictures, the page beside what the test reads: [light](phase-07/7c/copper-word-light-1440.webp),
[dark](phase-07/7c/copper-word-dark-1440.webp).

### 7D: browsers

| Browser | Result |
|---|---|
| Chrome (Chromium), Firefox | Copper drawn in the worker, pages work |
| Safari's engine (WebKit on Windows) | Copper drawn on the page, pages work |
| Robert's own phone, home Wi-Fi | Looks good (Robert, 2026-12-21). One phone; model and browser not recorded |
| A second kind of phone, screen reader | Not confirmed. [Checklist](phase-07/checks-for-robert.md) |

### 7E: security and cleanup

| Item | Result |
|---|---|
| `npm audit` | 0 advisories. Fixed without `--force`; 50 packages moved within their allowed ranges |
| Unused template code | `integrations.config.tsx`, 8 UI components (accordion, avatar, checkbox, form, navigation menu, separator, sheet, tabs) and 9 packages removed. Swiper stays: the live homepage uses it |
| Security headers, every page | `nosniff`, no framing, short referrer, no camera, microphone, location, payment or USB |
| Content policy | Report-only: nothing is blocked. No reports on the homepage, two case studies or the live homepage, in Chrome and Firefox |
| Policy reports | `/api/csp-report` writes one log line: the rule, the blocked address, the page path. No query strings or visitor details. Safari ignores a report-only policy, and logs an error on every page, if there is no such address |

**These headers cover the current live pages too**, once this branch is merged into `main`.

**Limit:** the policy allows inline scripts, which Next.js and the theme script need. It limits where scripts and data
come from, but is not full protection against injected scripts ([deferred.md](deferred.md)).

## 7. Stage 7F: final check

| Check | Result |
|---|---|
| Full suite, three browsers, two parts side by side | 1,006 passed, 2 failed (explained below), 63 skipped on purpose |
| Preview switched off: hidden pages stay hidden | 3 passed |
| Live homepage after the cleanup | Loads, no errors |
| Homepage speed, one run each | Phone 100 (LCP 1.2 s, TBT 50 ms), desktop 100 (LCP 0.3 s, TBT 0 ms) |
| Type check, lint, colour check, `npm audit` | Clean |

**The 2 failures:** contact form, Firefox. The robot presses Send within half a second of the page loading, and now and
then the page above finishes laying out between press and release, so the button moves away. Rushed: 3 of 81 clicks lost.
After the page settled: 0 of 53. A visitor can't reach the form that fast, so it was left as it is.

**Skipped or not fully covered:**

- The hero contrast test's full run (16 size and theme pairs), stopped at Robert's request: 10 had run, all passing.
  The shade's desktop edges were softened after that. Five desktop sizes were then checked at one moment each: no failures.
- A second kind of phone, and a screen reader: [checklist](phase-07/checks-for-robert.md).
- Lighthouse on the other four case studies, and the page-drawn copper measured by Lighthouse on its own.
- Real visitors' speed: there is no data until the redesign is live.

### Code review of Phase 7 (2026-12-21)

| Problem found | Fix | Guard |
|---|---|---|
| Copper could be gone for the rest of a visit: the 5-second wait for lost graphics ran on in a hidden tab | The wait counts only while the page is in view | `navigation-hero.spec.ts`, hidden tab test |
| Returning to the browser window could scroll back to Capabilities | Focus that only comes back with the window is ignored | `capabilities.spec.ts`, coming back to the window |
| A mouse press on a Capabilities case study link could scroll the page and lose the click | A press on the current step no longer scrolls; the keyboard still does | `capabilities.spec.ts`, mouse press |
| Junk sent to `/api/csp-report` added empty log lines | Only reports that name a rule are logged | `tests/unit/csp-report.spec.ts` |

The first three tests failed on the old build and pass on the new one. The affected tests ran in three browsers: 95 passed,
29 skipped on purpose, 1 failed (Chromium, the copper had not started within 7 seconds while two test runs shared the
computer; 20 of 20 passed on its own). The full suite was not run again. `/api/csp-report` has no rate limit: anyone can
still send made-up reports that name a rule.

**Before going live:** Robert's approval to merge. Nothing from this phase is on the live site.

## Evidence

- [Homepage phone, median run](phase-07/baseline/lighthouse-preview-mobile-2.html)
- [Homepage desktop, median run](phase-07/baseline/lighthouse-preview-desktop-2.html)
- [Dark Horde phone](phase-07/baseline/lighthouse-dark-horde-mobile-2.html)
- [Dark Horde desktop](phase-07/baseline/lighthouse-dark-horde-desktop-2.html)
- [All 12 runs](phase-07/baseline/lighthouse-all-runs.txt)
- [Downloads per page](phase-07/baseline/downloads.json)
- 7B: [Lighthouse reports, all runs, responsiveness data and copper comparisons](phase-07/7b/)
