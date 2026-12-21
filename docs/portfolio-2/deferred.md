# Everything left to do before release

**Collected:** 2026-12-19, from every phase note. **Updated:** 2026-12-20. This is the list to keep up to date. The older notes keep their own tables as a record.

## Robert decides or supplies

| Item | Needed |
|---|---|
| Résumé file | Its ERA Solutions title should match the site: Full-Stack Developer, in an apprenticeship program. A new file. The current one says seven years of service and has no teaching figures, and the page links to it |
| New wording | The Liquid Mirror question in [refinement-4.md](refinement-4.md#3-requires-roberts-confirmation), plus the case study headings and descriptions, the philosophy examples, form labels and messages, and the Liquid Mirror text |
| Desktop hero | Approval |
| Apprenticeship | Whether the paperwork says "Registered Apprenticeship" |
| Experience | Whether the missing "Contractor" and the certificate titles are right |
| Phone number | It is on the live site and left out here |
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
| LMS status | Two pull requests were still in review |
| Dark Horde version, and every "in development" status | They go out of date |
| Liquid Mirror prices, deposit and opening hours | They appear in the pictures |
| Legacy Leaders 7 name | It may become Legacy Leaders 007 |
| Portfolio 2.0 pictures | Retaken 2026-12-19. Needed again: the copper changed on 2026-12-20 ([copper-quality.md](copper-quality.md)) |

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
| Content security policy | No header yet. Needs a nonce strategy. The head script's hash changed on 2026-12-20 ([refinement-5.md](refinement-5.md#7-changes)) |
| Dependency warnings | `npm audit fix`, not forced |
| Unused template code | `integrations.config.tsx`, and `ui/form.tsx` with `react-hook-form` |
| Edge runtime warning | The link preview picture's route |
| `experimental.inlineCss` | Kept on: off was 0.1 s quicker on the homepage but 0.3 s slower on case studies ([phase-07.md](phase-07.md#f5-inlinecss-on-or-off)). Recheck at every Next.js upgrade |
| Desktop `sizes` for the main project screens | 74vw is an upper bound: their width follows the window height. Revisit if image weight on desktop matters |
| Content policy enforced (now report-only) | Set in `next.config.js` in Phase 07, with no reports on any page in Chrome or Firefox. Enforce it (rename the header to `Content-Security-Policy`) a week after the redesign goes live, if Vercel's logs show no `[csp-report]` lines from the site itself (browser extensions cause some) |
| Content policy without `'unsafe-inline'` scripts | Needs nonces, which make every page render on request. Revisit if the site ever takes user content or loads outside scripts |
| Worker source copied to `/_next/static/media/` by the server build | Harmless, never loaded. Revisit if Next.js changes how it bundles workers |
| Lighthouse on the other four case studies | Phase 07 measured the homepage and Dark Horde only (Robert's choice, 2026-12-21). Run all six pages if a case study's code or pictures change, and before launch |

## Release steps

| Item | Note |
|---|---|
| Full test run in three browsers, and the check that the hidden page stays hidden | Last done 2026-12-20 after Phase 06, with a game running: 981 passed, 54 skipped, 0 failed ([phase-06.md](phase-06.md#5-verification)). Again on a quiet computer after the last change |
| Move the routes | `HOME_PATH` in `src/content/site.ts`, then the sitemap |
| Browser tab icon | `src/app/icon.png` is still the old design, because the live site uses it |
| Link preview picture | Add PostgreSQL in `src/app/(site)/opengraph-image.tsx` |
| Remove the `(preview)` group and its flag | Once the new page is live |
