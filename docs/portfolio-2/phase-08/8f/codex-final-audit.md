# Codex final independent audit, and what followed

Recorded 2026-12-21. Three kinds of work are kept apart here:

- **Codex:** the independent audit, as Codex reported it
- **Claude:** the assessment of each finding, the fixes, and the checks run afterwards
- **Robert:** what only Robert can check or decide

## 1. Codex's verdict (Codex)

| Item | Result |
|---|---|
| Reviewed release candidate | `4fbab3b` on `redesign/portfolio-2` |
| Production baseline | `a215322` (`main`, the live site) |
| Score | 94/100 |
| Recommendation | Approved with conditions |
| Findings | P0: 0. P1: 0. P2: 2. P3: 2 |

| Category | Score |
|---|---|
| Visual design and UX | 9.7 |
| Cinematic motion and interaction | 9.4 |
| Professional content | 9.4 |
| Architecture and code quality | 9.3 |
| Repository cleanup | 9.3 |
| Accessibility | 9.3 |
| Performance | 9.5 |
| Security and contact form | 9.0 |
| Automated verification | 9.3 |
| SEO and routing | 9.6 |
| Deployment and rollback readiness | 9.2 |

## 2. What Codex verified itself (Codex)

- Branch heads matched; `a215322` is an ancestor of `4fbab3b`
- Clean install, TypeScript (with unused locals and parameters), ESLint, 58 contrast checks, `npm audit` (0)
- Production build with `ENABLE_DESIGN_PREVIEW` unset: six pages 200, six `/preview` redirects 308 to the right
  address, `/design-system` 404, unknown addresses show the new 404 page
- Six link-preview pictures, résumé, sitemap, robots and icons served
- Nine outside links 200. LinkedIn answered 999 (it blocks automated checks): Robert checks it by hand
- No Gmail credential markers in the browser code. All 64 public files referenced
- 144 screenshots: homepage and five case studies, both themes, desktop and phone, several scroll positions. The
  empty space in desktop case study captures is the scroll-driven opening (images grow from about 499 to 1,248 px
  at 1440 × 900), not a fault
- Motion: Copper Reveal and cancelling it, ribbons and pointer, touch scrolling, Copper Tide, rapid theme changes,
  pause and resume, reduced motion, worker and fallbacks, failed hydration recovery, Back and Forward, back-forward
  cache in system Chromium, scroll and theme restoration. All six pages also with JavaScript off, reduced motion on,
  and no OffscreenCanvas
- Lighthouse: **inspected** the Stage 8F evidence (13.9.0) and accepted it. **Did not re-run** the matrix
- Tests: reconciled Stage 8F's 1,112 passed with the registered inventory of 1,253. Its own targeted runs:

| Test group | Passed | Failed | Skipped |
|---|---|---|---|
| Unit, API, case studies, search, security, contact, Reveal, Tide | 166 | 0 | 0 |
| Cross-browser navigation, motion and release checks | 85 | 1 | 19 |
| Accessibility and Capabilities | 12 | 0 | 0 |
| Firefox on a virtual display | 1 | 1 | 0 |
| Firefox repeats, alone | 4 | 0 | 0 |
| WebKit repeats, alone | 3 | 0 | 0 |

Repeats are runs of the same tests, not extra tests.

## 3. The findings, and Claude's assessment

### P2-01: contact route accepted unintended content types

- **Codex:** `src/app/api/contact/route.ts:23` checked `^application/json\b`. `application/json-patch+json` and
  `application/json.foo` reached validation (400) instead of being refused (415).
- **Claude:** agreed, reproduced with the new tests before the fix (2 failed). Low risk: such a post still had to
  pass JSON parsing and validation, so nothing could be sent through it.
- **Fixed in `6c0a11b`:** the media type before any `;` is trimmed, lowercased and must equal `application/json`.
  Charset parameters and letter case still work. The site's own form sends `application/json`.
- **Tests added** (`tests/api/contact-route.spec.ts`): five types refused with 415 (`json-patch+json`, `json.foo`,
  `jsonx`, `text/plain`, and `text/plain` with a parameter mentioning JSON); three accepted (`application/json`,
  with `charset=utf-8`, and in mixed case with spaces). All 85 contact route and unit tests pass.

### P2-02: two browser tests that failed once

- **Codex:** Firefox's pause-and-resume test (`navigation-hero.spec.ts:308`) hit a browser crash while other browsers
  ran at the same time. WebKit's theme change during a held page transition (`travel.spec.ts:418`) timed out
  waiting for `data-theme-changing` to clear. Both then passed alone (Firefox 4 runs, WebKit 3).
- **Claude:** the marker is cleared two animation frames after the theme applies (`src/lib/theme.ts:35`). A browser
  that stops drawing frames while a transition is held would keep it longer; whether a real visitor can meet that
  can't be told from the code. The Firefox crash matches what this computer does under load: in Stage 8F, three
  browsers at once gave 63 timeouts, all passing when re-run one browser at a time.
- **Repeats, one browser at a time, normal settings, nothing loosened:**
  - Firefox, `ribbons move, freeze when paused, and resume`, 20 repeats of both drawing paths: **40 passed**
  - WebKit, `a theme change during the travel wins`, 20 repeats of both directions: **40 passed**
- **Outcome:** not reproduced, so no change to the application or the tests. Both situations are now in Robert's
  Firefox and Safari checks. Codex's original failures stand as recorded above.

### P3-01: duplicate SVG ids in the logo

- **Codex:** `BrandMark.tsx` is drawn in the header and the footer, so `brand-copper`, `brand-shine` and `brand-b`
  each appeared twice.
- **Claude:** agreed. Harmless today, but a second copy could pick up the other's gradient if one were ever hidden.
- **Fixed in `3d02cf7`:** React's `useId` gives every copy its own ids, rendered on the server, so there is nothing
  to mismatch when the page loads. No console errors on the homepage, a case study or the 404 page.
- **Checked:** both logos at 4× in both themes, and the header logo mid-shine on hover: unchanged.
- **Test added** (`tests/design-system/release-routes.spec.ts`): on every page and the 404 page, no id appears
  twice and every SVG `url(#…)` points inside its own drawing. It failed on the old code with the three ids above.

### P3-02: `/icon.png` returns 404 after the redesign

- **Codex:** the live site serves its old logo at `/icon.png`; the redesign does not.
- **Claude:** agreed it's optional, and left it. No page of the new site asks for it, and browsers take the icons
  each page declares. Registered in `deferred.md` with the trigger and the one-line redirect.

## 4. Changes since the audited commit

Codex's approval covers `4fbab3b`. These came after it and need Codex's check before release:

| Commit | What | Who asked |
|---|---|---|
| `eb48ffe` | Active Secret clearance in the identity line (hero and footer) and the About facts. Facts strip in three columns below 1440 px; the identity line no longer widens the hero's left column on a phone on its side | Robert, with the clearance wording |
| `683c5de` | Five certifications and five courses, names exactly as Robert typed them | Robert |
| `dd842b8`, `07c1dd1` | Résumé PDF: the clearance, then the same certifications and courses. Still two pages | Robert |
| `6c0a11b` | P2-01 fix and tests | Codex finding |
| `3d02cf7` | P3-01 fix and test | Codex finding |
| `39f9424` | Hero identity line capped at 43 characters: two lines on desktop, separators at line ends, short-laptop gaps tightened | Regression found by Claude's full run (section 5) |
| this commit | This record, the updated checklist, deferred list and release plan | Codex brief |

## 5. Regression checks on the new release candidate (Claude)

Production build with the preview switch, `next start`, one browser at a time:

**First full run** (after `3d02cf7`, before `39f9424`):

| Browser | Passed | Failed | Skipped |
|---|---|---|---|
| Chromium | 478 | 3 | 0 |
| Firefox | 320 | 1 | 69 |
| WebKit | 318 | 0 | 72 |

- The three Chromium failures were real: "worst contrast behind hero text" (light, 1280 × 600, 1440 × 900,
  2560 × 1300). The identity line, longer since the clearance, reached the ribbons: 2.8:1 against 4.5:1 needed.
  The targeted hero run after `eb48ffe` had passed; the full run caught it. Fixed in `39f9424`, after which all 16
  contrast tests and all 114 hero and screen-size tests pass.
- The Firefox failure ("focus stays clear of the sticky header at 900 × 1024, reduced motion") passed 10 repeats alone.

**Final full run** on `39f9424`:

| Browser | Passed | Failed | Skipped |
|---|---|---|---|
| Chromium | 480 | 1 | 0 |
| Firefox | 319 | 2 | 69 |
| WebKit | 318 | 0 | 72 |
| **Total** | **1,117** | **3** | **141** |

The three failures, each checked alone afterwards:

| Test | Alone | Verdict |
|---|---|---|
| Chromium: a long slow spell holds a still frame, then tries again | 5 of 5 passed | Timing under load |
| Firefox: empty form shows an error beside each field | 5 of 5 passed (whole contact file, 5 repeats) | Timing under load |
| Firefox: an email only the server rejects shows its error | 5 of 5 passed (same repeats) | Timing under load |

In those contact-file repeats, a fourth test failed once: Firefox's "Back to top" left the page where it was
(`contact.spec.ts:225`). Alone it failed 2 of 10; **on the audited commit `4fbab3b` it also failed, 1 of 20**, so it
predates these changes. Clicking it 20 times in Firefox outside the test runner never failed. No code changed; it is
tracked in `deferred.md` and on Robert's Firefox checklist.

Repeats are runs of the same tests and are not added to the totals.

**Production build without the preview switch** on `39f9424`: no warnings; the `@flag-off` test passed; `/` and
`/work/dark-horde` 200, `/design-system` 404, `/preview` 308, `/icon.png` 404 (P3-02, left as is).

Types and lint clean after every change.

## 6. Release conditions

1. ~~Codex verifies the changes in section 4~~ Done: section 7
2. Robert's walkthrough on real devices and a screen reader finds nothing that breaks a page or blocks a visitor
3. Robert confirms the facts and screenshot permissions (section 7 of the checklist)
4. Robert confirms the Vercel settings by name, preview isolation and the rollback deployment (section 6)
5. The exact merge preview is checked (release plan, step 2)
6. Robert explicitly authorizes the release

Kept as they are at launch, with follow-ups in `deferred.md`: firewall rule on Log, content policy report-only,
repeated-message guard per server instance. The real test email: sent by Robert from the preview on 2026-12-21 and received.

## 7. Codex's delta review of `4fbab3b..7ab18f6` (Codex)

| Item | Result |
|---|---|
| Reviewed | Every change after the audited commit, up to `7ab18f6` |
| Score | 94/100 |
| Recommendation | Approved with conditions |
| New release-blocking defects | None |
| Reviewed and accepted | Contact route fix, logo ids, branding, Robert's supplied content, responsive changes, hero contrast fix, résumé |
| Contrast fix on Linux | Confirmed. Four continuous contrast tests timed out under software rendering; all 24 batched checks with the same thresholds passed |
| Release candidate | `7ab18f6`, kept as is |

**One finding, P3, not new:** on a phone on its side (667 x 375) with Reduce Motion on, the Pause motion control
overlaps the bottom edge of Download Résumé by about 6 px. Codex: defer until after launch. Registered in
`deferred.md` with its trigger; no code changed before launch. **Fixed after launch** at Robert's request: on a phone
on its side the note "Reduced by your system setting" sits beside the button instead of under it, so the control
keeps the button's height and clears Download Résumé by 16 px. New test: the control covers no hero button or text at
eight sizes, with motion on and off.

Codex's remaining conditions: Robert's device walkthrough, the Vercel settings check, the facts, the optional real
test email, and the check of the exact merge preview. No merge or deploy until Robert authorizes the launch, and no
further redesign or remediation phase.
