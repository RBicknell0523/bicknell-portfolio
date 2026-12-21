# Phase 07 — Performance, accessibility and technical quality

**Status:** Stage 7A (baseline audit) done. Stages 7B to 7F wait for Robert's approval of the plan in section 4.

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

## Evidence

- [Homepage phone, median run](phase-07/baseline/lighthouse-preview-mobile-2.html)
- [Homepage desktop, median run](phase-07/baseline/lighthouse-preview-desktop-2.html)
- [Dark Horde phone](phase-07/baseline/lighthouse-dark-horde-mobile-2.html)
- [Dark Horde desktop](phase-07/baseline/lighthouse-dark-horde-desktop-2.html)
- [All 12 runs](phase-07/baseline/lighthouse-all-runs.txt)
- [Downloads per page](phase-07/baseline/downloads.json)
