# Everything left to do before release

**Collected:** 2026-12-19, from every phase note. **Updated:** 2026-12-21 (Stage 8E.2: closed rows removed; Codex delta review: one row added, then closed after launch). This is the list to keep up to date. The older notes keep their own tables as a record.

## Robert decides or supplies

| Item | Needed |
|---|---|
| New wording | The case study headings and descriptions, the philosophy examples, form labels and messages, and the Liquid Mirror text |
| Desktop hero | Approval |
| Portrait | A larger original, if there is one |
| Dark Horde screenshots (optional) | New ones whose title bar says 2.1.0. The current ones show 2.1.0 but are labelled 2.0.1 |

## Needs Robert's approval when the time comes

| Item | Why |
|---|---|
| Push, merge and deploy | Each one, every time |

## Check again right before release

| Item | Why |
|---|---|
| Teaching figures | They keep growing |
| Copper Tide on a real phone | In the device walkthrough. Phone speed on a quiet computer: done in Stage 8F |
| Copper Reveal on a real phone | Only checked in a slowed-down simulation. Watch for stutter while the page loads |
| LMS status | Two pull requests were still in review |
| Dark Horde version, and every "in development" status | They go out of date |
| Liquid Mirror prices, deposit and opening hours | They appear in the pictures |
| Legacy Leaders 7 name | It may become Legacy Leaders 007: the rename is an open pull request |
| Portfolio 2.0 pictures | Retaken 2026-12-21. If the homepage's first screen changes: run `scripts/release-pictures.mjs` |

## Pictures

| Item | When |
|---|---|
| LMS staff review and class screens are less sharp than the rest | When the staff branch runs locally |
| `public/images/ribbons/` | If the hero's copper changes: run `scripts/ribbon-stills.mjs` |

## Phase 05: motion

| Item | Note |
|---|---|
| Pages restored by Back in real Firefox and Safari | Playwright's browsers never restore from the cache. Check by hand: Phase 06 on a phone, Phase 07 on Safari ([refinement-5.md](refinement-5.md#13-still-open)) |
| Restore tests | Run only where Google Chrome is installed. Elsewhere they are skipped, with the reason |
| Safari, returning to the homepage | The old text disappears at once instead of fading. Safari's engine does not draw it. Look again when Playwright's WebKit is updated |

## Other projects

Not part of this portfolio. Each is fixed in its own repository.

| Item | Note |
|---|---|
| Liquid Mirror: "you're booked" message | It appears whenever the page address says so, without checking that Square was paid. Fix in that website's own maintenance work |

## Test failures being tracked

| Test | What is known | Closed when |
|---|---|---|
| Capabilities: a press still arrives when its scroll is interrupted | Firefox only, about 1 in 40 runs, two different outcomes, cause unknown. Never in Chromium or WebKit. **Accepted by Robert on 2026-12-20, not fixed** ([refinement-5.md](refinement-5.md#16-closeout-run-after-the-review-of-cec942c)) | Looked at again only if a visitor could notice it |
| Pause control: ribbons move, then freeze | The test pressed while the page was still scrolling. Fixed in refinement 3, and it has passed in every complete run since, Stage 8F included | An independent run confirms it |
| Firefox: Back to top sometimes doesn't move (`contact.spec.ts:225`) | Seen 2026-12-21: 2 of 10 alone, 1 of 20 on `4fbab3b`, so not new. 20 clicks outside the test runner all worked. On Robert's Firefox checklist | It happens by hand, or fails more often |
| Codex audit P2-02: Firefox pause and resume; WebKit theme change during a held transition | Each failed once in Codex's runs. 40 repeats each, alone, all passed (2026-12-21). No code change. On Robert's Firefox and Safari checklist | Either fails again |
| Navigation: the section being read is marked | Failed once in Firefox during a complete run on 2026-12-19: nothing was marked at Projects. 44 repeats passed and the cause is unknown. Not seen again in Phase 05's complete runs, nor in Stage 8F's (2026-12-21) | The cause is found, or it fails again |

## Phase 06 and 07: phones and speed

| Item | Note |
|---|---|
| A real phone: finger scrolling and frame rate | Only a simulated phone so far. Covered by [the device walkthrough](phase-07/checks-for-robert.md). On a real iPhone and Android phone, check: swiping over the copper, the finger light, the phone hero's readability in sunlight, the menu on a phone on its side, Safari's moving address bar, and Back restoring the page ([phase-06.md](phase-06.md#7-limits-and-what-is-still-open)) |
| 320 x 568 phone held upright | The hero buttons are just below the first screen. Revisit only if analytics show many visitors on that size |
| "Book now" demo on two short sizes | Its visible box stays small; the tap area is 44 px. Revisit if the Capabilities picture is redrawn |
| Real Safari and screen readers | Not checked yet. In [the device walkthrough](phase-07/checks-for-robert.md) |
| Final image compression and bundle size | With the speed work |

## Phase 07: code and security

| Item | Note |
|---|---|
| `experimental.inlineCss` | Kept on: off was 0.1 s quicker on the homepage but 0.3 s slower on case studies ([phase-07.md](phase-07.md#f5-inlinecss-on-or-off)). Recheck at every Next.js upgrade |
| Desktop `sizes` for the main project screens | 74vw is an upper bound: their width follows the window height. Revisit if image weight on desktop matters |
| Contrast test over all 16 size and theme pairs | Passed in full on 2026-12-21, with the new headline. Run again if the hero's text, shade or copper changes |
| Contact form rate limit: log to 429 | Active in log-only mode since 2026-12-21 (`phase-08.md`). Around 2026-12-28, check its traffic; with Robert's approval, switch the action to Too Many Requests (429) |
| Policy reports from Chrome and Safari | Firefox delivered one locally (Phase 8E). Chrome queued its report but sends none to a plain-HTTP server; WebKit sent none. After launch, trigger one on the HTTPS site and check Vercel's log for the `[csp-report]` line |
| Content policy enforced (now report-only) | Set in `next.config.js` in Phase 07, with no reports on any page in Chrome or Firefox. Enforce it (rename the header to `Content-Security-Policy`) a week after the redesign goes live, if Vercel's logs show no `[csp-report]` lines from the site itself (browser extensions cause some) |
| Repeated messages: best effort only | The contact route ignores the same attempt sent twice within 10 minutes, remembered per server instance (`recentAttempts` in `src/lib/contact.ts`). Vercel may run several instances, so a repeat can still get through. Accepted for launch (Codex audit). Revisit only if duplicate emails actually arrive |
| Old icon address `/icon.png` (Codex audit P3-02) | The live site serves its old logo there; the redesign returns 404, while every page declares its own icons. Left as is: no page of the new site uses it. If search results or bookmarks are seen asking for it after launch, redirect it to `/icon2.png` in `next.config.js` |
| Content policy without `'unsafe-inline'` scripts | Needs nonces, which make every page render on request. Revisit if the site ever takes user content or loads outside scripts |
| Worker source copied to `/_next/static/media/` by the server build | Harmless, never loaded. Revisit if Next.js changes how it bundles workers |
| Lighthouse after changes | All six pages measured in Stage 8F: phone 99 to 100, desktop 100. Run again (Lighthouse 13.9.0) if a page's code or pictures change |

## After launch

Robert launched on 2026-12-21 before these were done ([release-plan.md](phase-08/release-plan.md#before-the-release)).

| Item | Note |
|---|---|
| Device and screen reader walkthrough | [checks-for-robert.md](phase-07/checks-for-robert.md) sections 1 to 5, now on robert-bicknell.com. Anything that breaks a page or blocks a visitor: fix at once, or roll back |
| Facts to confirm | Same list, section 7. Nothing changes without Robert's answer |
| Liquid Mirror Lighthouse on the résumé | Measured 2026-12-22: performance 79 to 97, accessibility 94, so the résumé claims 100 only for Legacy Leaders 7. When Liquid Mirror reaches 100, add it to the Performance row in `docs/private/resume/resume.html` and rebuild `public/resume.pdf` |
| Console message after a page transition: "Transition was aborted because of invalid state. Page already revealed" | Seen once in the launch smoke test, after scripted clicks in a hidden (background) browser tab. The page worked and Back returned to Projects. Likely an unhandled `updateCallbackDone` promise in `src/lib/travel-script.ts` when the browser skips a transition; not verified. Look at it if it shows in a visible tab, or with the next code change to that file |

## Release steps

| Item | Note |
|---|---|
| Full test run in three browsers, and the check without the preview flag | Final run on `39f9424` (2026-12-21): 1,117 passed, 3 failed and passed alone, 141 skipped ([codex-final-audit.md](phase-08/8f/codex-final-audit.md)). Stage 8F before it: 1,112 passed on `3d0ecb4`. The flag-off build passed the same day (`@flag-off` test, `/design-system` 404). Again only if code changes before release |
| `README.md` | New draft, 2026-12-21. The "How it's built" section and the environment variable table were approved by Robert the same day (Stage 8E.2). Read it once more on GitHub before release |
| Release and rollback | Follow [phase-08/release-plan.md](phase-08/release-plan.md). Every step needs Robert's OK |
