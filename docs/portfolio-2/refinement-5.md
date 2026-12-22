# Refinement 5: Phase 05 technical closeout

**Date:** 2026-12-20. **Status:** reviewed at 9.5/10 and approved, on condition of a complete run on a quiet computer. That run is done (section 16). **Phase 05 is closed.**
**Started from:** the "Portfolio 2.0 — Phase 5 Technical Closeout" brief. Reviewed commit `3ed870c` (9.5/10). Baseline `f790456`.
**Branch:** `redesign/portfolio-2`, after the copper commits `493c203` and `7bde026`.

## 1. Summary

- The reviewer's concern was real. Pages restored by Back and Forward showed the theme and pause from before.
- A second defect turned up: a page left during its entrance could lose its motion for good when restored.
- Both are fixed with small changes to the existing theme and motion code. No design, timing or library changed.
- The earlier tests could not have caught either. Playwright's browsers never restore a page from the cache.
- New tests: 8 for restored pages, 10 for Back, Forward and theme changes during a running transition, 1 for Capabilities.
- 4 of the 8 restore tests fail on the old code, one for each defect. The other 4 pass on both versions: that behaviour was already right, and they now guard it.

## 2. What the independent review asked

| Concern | Found by | Result here |
|---|---|---|
| Theme after a restored page | Reading the code | **Reproduced and fixed** |
| Pause after a restored page | Reading the code | **Reproduced and fixed** |
| Back and Forward during a running transition | Missing tests | Tested, no defect |
| Theme change during a running transition | Test too weak | Tested both ways, no defect |
| Capabilities after Back | Wanted a fuller scenario | Tested with its real controls, no defect |
| Safari: old text disappears on the return | Accepted limitation | Unchanged, still listed |
| Firefox menu marker | Tracked | Unchanged, still open |

## 3. How the back-forward cache was investigated

1. A probe script recorded `pageshow` and its `persisted` flag, plus a marker left on the page before leaving.
2. Run in Playwright's Chromium, Firefox and WebKit: `persisted` was false every time. Pages were loaded again.
3. Playwright starts Chromium with `--disable-back-forward-cache`. Removing it did not help: Chrome reported the reason as "masked".
4. A plain two-page site with no Next.js code gave the same result. So it is the test browsers, not this site.
5. Installed Google Chrome 159 and Microsoft Edge 159, with the cache on, restored both the plain site and this site.
6. The reproduction was then repeated in installed Chrome and Edge.

## 4. Browsers and what they support

| Browser | Restores pages from the cache under test | Page transitions |
|---|---|---|
| Playwright Chromium | No: started with the cache off, and still not with it on | Yes |
| Playwright Firefox 162 | No, even for a plain site | Yes |
| Playwright WebKit 27.2 | No, even for a plain site | Yes |
| Installed Google Chrome 159 | **Yes** | Yes |
| Installed Microsoft Edge 159 | **Yes** | Yes |

Real Firefox and Safari do restore pages. They were not available here: see section 13.

## 5. Each concern, before the fix (installed Chrome and Edge)

| Scenario | Expected | Before |
|---|---|---|
| Dark homepage, Light chosen on a case study, Back | Light, button says Light | **Dark, button says System** |
| Forward to that case study | Light | Light |
| Pause on a later page, Back | Paused | **Moving** |
| Back again, to a homepage left after 0.8 s | Paused, motion intact | **Moving, and motion switched off for good** |
| Reduced motion turned on while away, Back | Paused | Paused (already right) |

## 6. Causes

| Defect | Cause |
|---|---|
| Stale theme and pause | The head script reads both once, when a page loads. A restored page does not load again, and nothing read them on its return. The theme and motion stores in React kept their old values too |
| Stale value even after a fix | `safe-storage.ts` kept every write in memory and preferred it to storage, so a restored page read its own old choice |
| Motion switched off | The 3-second safety timer waits for `html.entered`, which waits for the entrance animations. The cache freezes those animations. On return the timer ran out first, took it for a failed start and added `motion-recovered` for good. The Capabilities scroll story and the header fade then stop on that page |

## 7. Changes

| File | Change |
|---|---|
| `src/lib/theme-script.ts` | Theme and motion are read by two small functions, run on load and again on `pageshow` when `persisted`. That runs before the restored page is shown. A value that cannot be read keeps the page's own. The safety timer now waits for `html[data-hydrated]` |
| `src/lib/theme.ts` | On a restored page, tells the theme controls and the browser bar colour |
| `src/lib/motion.ts` | On a restored page, reads pause and the computer's reduced-motion setting again and tells the controls |
| `src/lib/safe-storage.ts` | Memory only holds a write that failed. Storage is read otherwise |
| `src/components/motion/EntranceController.tsx` | Sets `data-hydrated` as soon as React runs |

- One listener each, added once when the module loads. No polling.
- `pagereveal` was considered. It fires on every arrival and cannot tell a restore from a new load, so `pageshow` is used. It runs first, so the travel script reads the current pause when it decides whether to animate.
- The live homepage at `/` does not load any of this code.
- **Security phase:** the head script's text changed, so its hash changed. The new hash is `sha256-wMbxEjJgrjdjXBqwT5qrDrJzZnsermpwWii4zTJipIY=` (was `sha256-ePefFveVO7aOBF/Vd/FyESbufhgMlUpakHNLGux/poI=`). It was taken from the served page and from the source, and both agree. The travel script did not change.

## 8. Back and Forward during a running transition

Each test holds the next page's transition still the moment it starts, checks that it is running, then acts. No test waits a fixed time for a transition.

| Scenario | What is checked | Result |
|---|---|---|
| A: Back during the opening | Homepage returns at the project, scroll within 150 px, nothing left behind, no script errors | Passes, three browsers |
| B: Back during the return | Case study returns, theme button works, next-project link works | Passes, three browsers |
| C: Forward during a Back | Lands on the right case study, theme and pause unchanged | Passes, three browsers |
| D: Six Back and Forward steps, each during a transition | Each step running when left, no name used twice, right page at the end, "All projects" still works | Passes, three browsers |

## 9. Theme and motion

| Scenario | Result |
|---|---|
| Theme changed during the transition, dark to light and light to dark, then Back and Forward | Passes, three browsers |
| Three quick changes during the transition, ending on System | Passes, three browsers |
| Theme changed with motion paused, then Back and Forward | Passes, three browsers |
| Pause, Back, Forward, resume, Forward | Passes, three browsers. The last step travels again |
| Restored page: theme chosen elsewhere, both ways, including the first frame shown | Passes, Chrome |
| Restored page: System theme after the computer's theme changed | Passes, Chrome |
| Restored page: pause and resume chosen elsewhere | Passes, Chrome. No transition runs while paused |
| Restored page: reduced motion turned on while away | Passes, Chrome |
| Restored page left during its entrance keeps its motion. The test makes the entrance last 20 s, so it is certainly unfinished when the page is left | Passes, Chrome |
| Restored page: theme button still works | Passes, Chrome |
| Restored page with storage blocked keeps its own theme | Passes, Chrome |

How the browsers differ when the theme changes during a transition:

- Firefox and WebKit end the page transition and run the theme's own fade.
- Chromium lets the page transition finish (about 0.7 s) and changes the theme at once.
- Both end clean. Nothing was changed for this.

## 10. Capabilities

New test, three browsers: reach Capabilities from the header, move to step 3 with its own buttons, open a case study, press Back.

- Scroll position within 3 px.
- Step 3 still marked and shown.
- Its buttons still move to steps 1 and 4.

Result: passes in all three. The older test for Back into the middle of the section still passes.

## 11. Evidence

The tests are the evidence. No new recordings were made, because no transition or layout changed. The raw probe output is summarised in sections 4 and 5.

## 12. Checks

### Old code against new

The restore tests were run against the code from before this fix. For that one run, the wait for React used a check both versions have, since the old code has no `data-hydrated`.

| Test | Old code | New code |
|---|---|---|
| Theme chosen elsewhere, dark to light | **Fails**: first frame dark | Passes |
| Theme chosen elsewhere, light to dark | **Fails**: first frame light | Passes |
| Pause chosen elsewhere | **Fails**: not paused | Passes |
| Left during its entrance | **Fails**: `motion-recovered` added | Passes |
| System theme, reduced motion, theme button, blocked storage | Pass | Pass |

### Complete runs

| Check | Result |
|---|---|
| Types and lint, including contrast | Clean |
| Production build, with and without the preview flag | Passes |
| Complete run 1, Chromium, Firefox and WebKit | 904 passed, 46 skipped, 4 failed. Three were timeouts in the focus-under-header test; one was the entrance test leaving too late on a busy computer, since rewritten |
| Complete run 2, final code except the 20 s entrance change | **907 passed, 46 skipped, 1 failed**: the focus-under-header test (853 x 480) timed out |
| The entrance test after its change, old and new code | Fails on old, passes on new. All 8 restore tests pass |
| Focus-under-header tests alone, five sizes, three times each | 15 passed |
| Built without the preview flag | 1 passed: preview pages return 404, the live homepage works |

**About the timeouts.** World of Warcraft was running throughout, with the processor at 88%. The same focus tests already took 20 to 31 s of their 45 s in earlier complete runs.

A Chromium-only run without the new restore tests also timed out, in an unrelated projects test. Every test that timed out passed when run alone. No assertion failed in either complete run.

A complete run on an idle computer is still owed before Phase 05 closes. No time limit was raised to hide this.

The 46 skipped are mostly the restore tests in Firefox and WebKit (16), plus checks that only apply to some browsers.

## 13. Still open

| Item | Note |
|---|---|
| Real Firefox and Safari restoring pages | Playwright's builds cannot. Check by hand in Phase 06 on a phone and in Phase 07 on Safari: steps in section 5 |
| Restore tests need installed Chrome | They are skipped, with the reason, where Chrome is missing |
| A complete run on an idle computer | Both complete runs here had timeouts while a game was running. See section 12 |
| Safari: old text disappears on the return | Unchanged. Look again with real Safari |
| Firefox menu marker | Still open. Nothing here explains it |

## 14. Files changed

| File | Change |
|---|---|
| `src/lib/theme-script.ts`, `theme.ts`, `motion.ts`, `safe-storage.ts` | Section 7 |
| `src/components/motion/EntranceController.tsx` | Section 7 |
| `tests/site/restore.spec.ts` | New: 8 tests, installed Chrome |
| `tests/site/travel.spec.ts` | 10 new tests. The old theme test is replaced by a stronger pair |
| `tests/site/capabilities.spec.ts` | 1 new test |
| `docs/portfolio-2/refinement-5.md` | This report |
| `docs/portfolio-2/phase-05.md`, `deferred.md`, `README.md` | Status and open items |

## 15. Recommendation

Phase 05 is ready for its final independent review. Close it if the reviewer agrees, after one complete run on an idle computer. The hand checks in real Firefox and Safari move to Phases 06 and 07, which need a phone and a Mac.

## 16. Closeout run (after the review of `cec942c`)

Run on a quiet computer: the game and its launcher closed, processor 16 to 36% before starting.

| Check | Result |
|---|---|
| Types and lint, including contrast | Clean |
| Production build with the preview flag | Passes |
| Complete run, Chromium, Firefox and WebKit | **907 passed, 46 skipped, 1 failed** |
| Focus-under-header tests (15) | All passed, in 4 to 22 s of their 45 s. The earlier timeouts do not occur on a quiet computer |
| Built without the preview flag | 1 passed: preview pages return 404, the live homepage works |

**The one failure.** "Capabilities: a press still arrives when its scroll is interrupted", in Firefox only. The test stops a smooth scroll part-way, as a busy computer can.

| Repeat | Result |
|---|---|
| Firefox, 40 times | 39 passed, 1 failed |
| Chromium and WebKit, 10 times each | 20 passed |

The two failures seen did not look the same:

- In the complete run, the story arrived at step 1, but its text was still hidden after 7 seconds.
- In the repeat, the story never scrolled back to step 1.

The cause was not found. A real visitor who scrolls, taps or presses a key takes over at once, so this needs a scroll that stops by itself, in Firefox. If it happens, the next scroll puts it right.

**Accepted by Robert** on 2026-12-20, not fixed: "As long as it's functioning relatively reliable we should be good". It stays in the deferred list, with no test weakened or skipped.

Phase 05 is closed with this run. Phase 06 starts from here.
