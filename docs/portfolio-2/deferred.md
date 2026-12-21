# Everything left to do before release

**Collected:** 2026-12-19, from every phase note. **Updated:** 2026-12-21. This is the list to keep up to date. The older notes keep their own tables as a record.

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
| Vercel Firewall rule for the contact form | Second layer against spam, and a limit on message size |
| One real test message | The form has only been tested without sending |
| Vercel preview protection | Only if the hidden page is ever switched on there |

## Check again right before release

| Item | Why |
|---|---|
| Teaching figures | They keep growing |
| Copper Tide on a real phone, and phone speed on a quiet computer | Measured with other programs running: phone score 93 to 98 |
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
| Moving between projects and case studies | **Closed 2026-12-20** ([phase-05.md](phase-05.md), [refinement-5.md](refinement-5.md)) |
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
| Pause control: ribbons move, then freeze | The test pressed while the page was still scrolling. Fixed in refinement 3, and it has passed in every complete run since | An independent run confirms it |
| Navigation: the section being read is marked | Failed once in Firefox during a complete run on 2026-12-19: nothing was marked at Projects. 44 repeats passed and the cause is unknown. Not seen again in Phase 05's complete runs | The cause is found, or Phase 07's complete runs stay clean |

## Phase 06 and 07: phones and speed

| Item | Note |
|---|---|
| Speed score | Target 90. Last measured 73 to 75 |
| Phone spacing and layout polish | **Done in Phase 06** ([phase-06.md](phase-06.md)) |
| A real phone: finger scrolling and frame rate | Only a simulated phone so far. On a real iPhone and Android phone, check: swiping over the copper, the finger light, the phone hero's readability in sunlight, the menu on a phone on its side, Safari's moving address bar, and Back restoring the page ([phase-06.md](phase-06.md#7-limits-and-what-is-still-open)) |
| 320 x 568 phone held upright | The hero buttons are just below the first screen. Revisit only if analytics show many visitors on that size |
| "Book now" demo on two short sizes | Its visible box stays small; the tap area is 44 px. Revisit if the Capabilities picture is redrawn |
| Real Safari and screen readers | Not checked yet |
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
| Content policy without `'unsafe-inline'` scripts | Needs nonces, which make every page render on request. Revisit if the site ever takes user content or loads outside scripts |
| Worker source copied to `/_next/static/media/` by the server build | Harmless, never loaded. Revisit if Next.js changes how it bundles workers |
| Lighthouse on the other four case studies | Phase 07 measured the homepage and Dark Horde only (Robert's choice, 2026-12-21). Run all six pages if a case study's code or pictures change, and before launch |

## Release steps

| Item | Note |
|---|---|
| Full test run in three browsers, and the check that the hidden page stays hidden | Last done 2026-12-20 after Phase 06, with a game running: 981 passed, 54 skipped, 0 failed ([phase-06.md](phase-06.md#5-verification)). Again on a quiet computer after the last change |
| Move the routes | Set `HOME_PATH` to `''` in `src/content/site.ts`. The sitemap, addresses and "noindex" follow it |
| Browser tab icon | The new icons are in `src/app/(preview)/`. Move them with the routes, and remove `src/app/icon.png` with the old site |
| Link preview pictures | Connected in Stage 8D. `src/app/(site)/opengraph-image.tsx` goes with the old site |
| `README.md` | New draft, 2026-12-21. Needs Robert's approval |
| Unused template pictures | `next.svg`, `vercel.svg`, and `404.svg`, `about/about.svg`, `logo/logo.svg`, `favicon.ico` in `public/images/`. Remove with the old site |
| Remove the `(preview)` group and its flag | Once the new page is live |
