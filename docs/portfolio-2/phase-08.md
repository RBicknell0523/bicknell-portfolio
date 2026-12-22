# Phase 08: production readiness and release

**Started:** 2026-12-21, from commit `ad4d16f`. **Status:** Stages 8A to 8D done, README draft waiting for Robert's approval. The design is frozen. Nothing is merged or deployed.

## Stage 8A: facts and wording

Every homepage and case study claim was checked against GitHub, the live sites, the certificates and Robert's paperwork.

### Confirmed by Robert, 2026-12-21

| Item | Before | Now |
|---|---|---|
| ERA Solutions title | Full-Stack Developer | Software Developer Apprentice, the official title. "Full-Stack Developer" stays the professional identity in the hero and page title |
| ERA Solutions dates | June 2026 – Present, one title | The same, split: contractor from June to October 2026, apprentice since October 2026 |
| Program | U.S. Department of Labor apprenticeship | Registered Apprenticeship Program |
| LMS case study role | Full-stack developer | Software developer apprentice |
| Certifications | No issuer | Issued by the Coalition of Information Technology Businesses (CoITB) |
| Liquid Mirror | Business website | Client website. Who chose the $15 deposit is still not claimed |
| Legacy Leaders 7 | A licensed insurance agent | Two licensed insurance agents, as the live site says. The name stays until that site changes |
| Army service | Dates only | No change. Where a number is needed: "over six years", not seven |
| Phone number | Left out | Stays out of the site and the new résumé |

### Checked, no change needed

| Item | Result on 2026-12-21 |
|---|---|
| LMS | Showcase merged, the other features still under review |
| Dark Horde | 2.1.0 is the latest version |
| Teaching figures | 100+ students, 12 classes. Check again at release |
| Public links | All open, except LinkedIn, which blocks automated checks: click it by hand |

**Checks:** types and lint clean. About and Experience tests passed in three browsers (27), case study tests in Chromium (27).
No sideways overflow at 1440 px and 390 px. The full suite runs in Stage 8F.

## Stage 8B: résumé

**Approved by Robert, 2026-12-21**, and now `public/resume.pdf`. The live site keeps the old file until launch.

- It matches the confirmed ERA Solutions title and dates, "more than six years" of service, and the certification issuer.
- It adds the teaching work, LMS work, main projects and current skills. Docker and Azure were added by Robert. They are not in the site's Capabilities, where each tool group links to example projects.
- No phone number, ZIP code, birthplace or photo.
- Checked on desktop and phone sizes in Chromium: the hero button downloads the new file, and the menu link opens it.

### Case studies

- **Portfolio 2.0:** a new section on the Phase 7 speed work, "Keeping the copper, losing the freeze". Wording approved by Robert, 2026-12-21.
  Its numbers are the Stage 7B medians (homepage, simulated phone), not the final release measurements, and it says "in lab tests".
- **The other four:** facts checked in Stage 8A. No other wording changes.
- **At launch:** the Portfolio 2.0 status changes from "In development" to "Online".

## Stage 8C: pictures and branding

One script makes all of these from the running site: `node scripts/release-pictures.mjs`. The copper is held at one moment, so a retake looks the same.

| Item | Result |
|---|---|
| Portfolio 2.0 pictures | Dark, light and phone retaken with the current copper. Same sizes and names |
| Browser tab icon | The RB monogram on obsidian, as SVG and PNG, plus an iPhone icon. Hidden pages only: the live site keeps its own icon until launch |
| Link previews | Six pictures, 1200 x 630, 56 to 77 KB, in `public/images/share/`: the homepage and each case study. Not connected to the pages yet (Stage 8D) |
| Theme colors | Already set for both themes. No change |
| Hidden data in pictures | No camera or editing data in any project, share or portrait picture |

### Other projects' pictures, looked at again

| Project | Result |
|---|---|
| Liquid Mirror | Prices matched the live site in Stage 8A. No change |
| LMS | Sample people only. The two staff screens stay less sharp than the rest |
| Legacy Leaders 7 | The name matches the live site. No change |
| Dark Horde | Player names stay covered. The title bar still reads 2.0.1; new screenshots are optional |

### Found in Stage 8C

- **The repository's `README.md` was still the old template's**, about an OpenAI demo. The Portfolio 2.0 "View the code" button leads there. Its three pictures showed no real key. Replaced in Stage 8D.
- **Six picture files in `public/` are not used by any page.** They came with the template.

**Checks:** views in [phase-08/views](phase-08/views/) at five sizes, both themes, no sideways overflow. Types clean, lint without errors.
Case study and Selected Work tests: 108 passed in three browsers. The full suite and Lighthouse run in Stage 8F.

## Two wording changes from Robert, 2026-12-21

| Where | Before | Now |
|---|---|---|
| Hero | Driven by curiosity. Built with purpose. | Engineering digital experiences with purpose. The last word changes to precision, creativity and intention, as in Concept D |
| Contact | Let's start a conversation. | Let's discuss your vision. |

- **Four lines, slightly smaller.** "With creativity." is longer than the old last line. At 1440 px the letters go from 128 to 100 px, on a 390 px phone from 83 to 55 px.
- **The soft shade** behind the last line now covers its full length.
- **Phone on its side:** smaller letters, so the text and both buttons stay on the first screen.
- **Also fixed:** the shade behind the text ended in a straight edge on tablets and sideways phones. It fades out now.
- **Case study:** the "Today" caption no longer says "New wording". It says "The headline in four lines, and copper that fills the screen".
- The Portfolio 2.0 pictures were retaken with the new headline.

## Stage 8D: search and sharing

| Item | Result |
|---|---|
| Titles, descriptions, own addresses | On the homepage and all five case studies (`src/lib/page-metadata.ts`) |
| Link previews | The six pictures from Stage 8C are connected |
| Sitemap | Named `robertbicknell.dev`, which isn't this site. Now `robert-bicknell.com`, with the case studies added at release. **The live site has the wrong address until launch** |
| `robots.txt` | New. The live site has none |
| Hidden pages | Still marked "noindex". Setting `HOME_PATH` to `''` at release opens them, adds them to the sitemap and corrects every address |
| `SITE_URL` | No longer read. The address is in `src/content/site.ts` |
| Edge runtime warning | Gone |
| `README.md` | New draft. The template's three pictures are removed, and the package is named `bicknell-portfolio` |

New test: `tests/site/search.spec.ts`.

**To do after launch, by Robert:** submit the sitemap in Google Search Console, and check the website link on the GitHub and LinkedIn profiles.

**Checks (headline and Stage 8D):** types and lint clean. Hero, contact, case study, travel, no-JavaScript, live-page and search tests: 499 passed, 53 skipped on purpose, in three browsers.
Layout tests passed after the size they expect was updated. The readability check over the copper passed at all 16 size and theme pairs.
Its first run failed on ten: it had measured the hidden screen reader text beside the new last line. It now measures only what is seen, and the full place of the longest word.
The full suite and Lighthouse run in Stage 8F.

## Stage 8E

### Copper start-up recovery (fixed)

**The fault:** the copper's 10-second limit ended at the worker's first message, sent before it had set up graphics. A worker that stalled after that left only the static glow, for good. On 2026-12-21 one of six windows opened together got no copper in 30 seconds, with a game using the graphics card. Likely this fault; not confirmed.

**The fix** (`src/lib/copper-ribbons.ts`, `src/lib/copper.worker.ts`):

- The limit now lasts until the worker's first report that it has drawn, or that it can't. Then the copper is drawn on the page instead.
- It counts only while the tab is in view. A tab opened in the background holds back the worker's frames, and the shader is built frame by frame. Each return to the tab gives the full 10 seconds again.
- The worker's "alive" message is gone; nothing needs it now.

**Tests** (`tests/site/navigation-hero.spec.ts`, copper worker fallbacks):

| Test | Old code | New code |
|---|---|---|
| The worker starts, then stalls before drawing | Failed: stayed on the glow | Passes: drawn on the page |
| A tab opened in the background: not failed while hidden, full time once shown | Failed | Passes |

The 8 earlier fallback tests still pass.

### Restored pages with the Reveal and the Tide (checked)

Refinement 5 fixed theme and pause on pages restored by Back and Forward. The two design additions came after it, so two restore tests were added (`tests/site/restore.spec.ts`, real Chrome with the cache on):

| Left while | Comes back with |
|---|---|
| A theme wave runs | The new theme, no trace of the wave, the right label. The next press plays exactly one wave |
| The opening runs | No opening, not played again, the hero visible, motion still on |

Both passed on the first real run, so no site change was needed. A first draft of the wave test failed twice, both test mistakes: its storage helper re-seeded the old theme on every load, and its slow-down also stretched Back's own transition.

**Still by hand:** real Firefox and Safari restore pages differently, and neither is installed here (`deferred.md`).

**Checks:** types and lint clean. Hero and copper, wave, opening, restore and no-script tests: 323 passed, the skips on purpose, in three browsers. All restore tests run twice: 20 of 20.

### Contact form (checked, four gaps closed)

**Already in place** (Phases 2 and 3): validation on the server, with a looser matching check beside each field; size limits counted in bytes; no line breaks in fields that reach mail headers; HTML escaped; a hidden spam field; a guard against a fast second click; typed text kept after any failure; errors never show internal details. Covered by 40+ unit, server and page tests.

**Closed in 8E:**

| Gap | What could happen | Change |
|---|---|---|
| Gmail could stall for minutes | The form gives up after 30 s and says it couldn't confirm, while the email may still go out later: a retry then sends it twice | The mailer gets 10 s to connect and 15 s of silence mid-send (`route.ts`), so a stall becomes a clear "not sent" |
| A retry after "couldn't confirm" | Two copies of one message | Each message carries an attempt id, kept while the same text is sent again (`ContactForm.tsx`). The server skips an id it sent in the last 10 minutes and answers "sent" (`contact.ts`) |
| Posts from other sites' pages | Another site could make its visitors' browsers post to the form | Refused with 403 when the browser marks the post as cross-site. Bodies that aren't JSON get 415 |
| No message for rate limiting | A visitor stopped by the firewall would only read "try again" | 429 now says to wait a few minutes, or email instead |

**Limit of the duplicate check:** the server remembers attempt ids in memory. A quick retry usually reaches the same warm instance; one that reaches a fresh instance can still send twice. A shared store would close that, which a personal contact form doesn't justify.

**Tests added:** a repeated attempt is sent once; a failed attempt can be retried; a malformed id is refused; a cross-site post gets 403; a non-JSON body gets 415; a retry keeps its id and a changed message gets a new one; 429 says to wait and keeps the text. All 122 contact tests pass in Chrome, Firefox and Safari's engine.

**Not done:**

- **Real Firefox:** not installed here; Playwright's Firefox build ran the page tests. On Robert's device walkthrough (`checks-for-robert.md`).
- **A real email:** automated tests use a mocked sender. One real test email needs Robert's approval first.
- **Rate limiting:** needs the Vercel Firewall, proposed below. Not activated.

### Vercel Firewall rule (active, log only)

**Added on 2026-12-21 at Robert's request, in log-only mode.** Published in the Vercel dashboard for the `bicknell-portfolio` project (Hobby plan): rule "Contact form rate limit", id `rule_contact_form_rate_limit_61wAWI`. Saved settings checked afterwards: path `/api/contact`, method POST, fixed window 600 seconds, 5 requests, keyed by IP address, then Log. Request headers are not logged. Afterwards the live homepage answered 200 and `/api/contact` its usual 405 to a plain visit. No message was sent.

**Next, needs Robert's approval:** around 2026-12-28, look at the rule's traffic (Firewall, the rule, View Traffic). If no real visitor came near the limit, change the action to Too Many Requests (429) and publish.

The proposal as approved, from Vercel's documentation on 2026-12-21 (rate limiting updated 2026-11-20, usage and pricing 2026-12-03). The project's plan isn't recorded here; the rule fits both Hobby and Pro.

**One rate-limit rule:**

| Setting | Value |
|---|---|
| Matches | Request path equals `/api/contact`, method POST |
| Counted by | IP address |
| Window | Fixed, 10 minutes (the longest Hobby and Pro allow) |
| Limit | 5 requests |
| Action | Too Many Requests (429), which the form now explains |
| First week | Log only: nothing is blocked; check the log for real visitors near the limit |

**Why 5 in 10 minutes:** a real visitor sends one message, perhaps two or three with retries. A script sending more is stopped within the minute.

**Cost:**

- Hobby: rate limiting is included, with 1,000,000 checked requests. The contact form gets a handful.
- Pro: usage-based, priced by region. Vercel's page gives no per-request figure; at this volume it should be negligible, but that's my estimate, not a quote.
- Blocked requests don't count towards data transfer or requests.
- Custom rules, IP blocking and DDoS protection are free on every plan.

**Limits:**

- Hobby allows one rate-limit rule per project, within three custom rules. This uses the one.
- Counters are per region: someone sending from several regions could exceed 5 in total.
- No longer block after a breach on Hobby (Pro and Enterprise only). The limit resets each window.
- It protects production only, and it also covers the current live site's form, which posts to the same address. It takes effect at once, with no redeploy.

**Not recommended:** Vercel's bot challenge on this endpoint. A challenged API route works only for a browser that has already passed a challenge page, so visitors' form posts could be refused.

**To change it:** Vercel dashboard, the project, Firewall, Rules, "Contact form rate limit". Set the action, Save Rule, then Publish. To remove: Delete Rule, then Publish. Either takes effect at once, with no redeploy.

### Security settings and the policy report endpoint

**Headers:** unchanged except one addition, `Cross-Origin-Opener-Policy: same-origin`, so pages this site opens, or that open it, get no handle on its window. Nothing on the site uses one. HSTS (two years) is already added by Vercel: checked on the live site. The content policy stays report-only (`deferred.md`).

**Both endpoints read bodies with a limit** (`src/lib/read-limited.ts`, shared by `api/contact` and `api/csp-report`). Before, each read the whole body and then checked its size: a declared size was refused early, but a body sent in chunks declares none, so all of it was held in memory first. Reading now stops just past the limit (32 KB for the contact form, 16 KB for reports).

**Report logging is capped** (`src/lib/report-log.ts`): at most 20 lines a minute per server instance, then one line saying how many were skipped. Anyone can post fake reports; a flood can no longer fill the log or bury real reports.

**Real reports, sent by a browser that met a picture from another site:**

| Browser | Result |
|---|---|
| Playwright's Firefox | Delivered and logged: `[csp-report] img-src blocked https://example.com/… on …/preview/work/dark-horde` |
| Google Chrome | Builds the report for the right destination (seen in Chrome's own report queue), but sends nothing to a plain-HTTP local server, even with background networking allowed. To confirm on the HTTPS site after launch |
| Playwright's WebKit | Sent nothing here. To confirm on a real Safari |

**Tests added** (`tests/unit/request-limits.spec.ts`): a body within the limit is read whole; an endless body is abandoned just past the limit; exactly at the limit passes and one byte over doesn't; the log cap and its skipped count.

**Checks:** types and lint clean. Server, unit, contact, search, travel, restore, wave and no-script tests: 327 passed, the skips on purpose, in three browsers.

### Routes ready for launch (done on the branch, not live)

**The redesign now lives at the site root on this branch.** The live site is untouched: it changes only when this branch is merged into `main` (see the release plan).

| Address | Before | Now |
|---|---|---|
| Homepage | `/preview`, hidden without the preview flag | `/`, open to search engines |
| Case studies | `/preview/work/<project>` | `/work/<project>` |
| Old preview addresses | | Permanent redirect (308) to the new ones (`next.config.js`) |
| Unknown address | The old site's 404 | The redesign's own 404: header, footer, "Go to the homepage" |
| `/design-system` | Hidden without the flag | Unchanged: still hidden without the flag, and never indexed |
| Sitemap | Homepage only | Homepage and the five case studies |

**Changed, every place that used the hidden address** (search: `HOME_PATH`, `/preview`, `(preview)`, `(site)`):
- `src/content/site.ts`: `HOME_PATH = '/preview'` became `HOME = '/'`; case studies at `/work/<id>`
- `src/app/layout.tsx` (was the `(preview)` layout): the blanket "noindex" removed
- `src/app/page.tsx`, `src/app/work/[slug]/page.tsx`: moved, flag check removed
- `src/app/design-system/page.tsx`: moved, keeps its flag check and now sets its own "noindex"
- `src/app/not-found.tsx`: rewritten in the redesign's layout
- `src/app/sitemap.ts`, `src/components/site/CaseStudy.tsx`, `src/content/projects.ts`, `src/lib/travel-script.ts`, `src/lib/reveal-script.ts`: the new address
- New icons moved to `src/app/`; the old `src/app/icon.png` removed
- Tests: `tests/helpers.ts`, `search`, `travel`, `case-study`, `responsive`, `navigation-hero` specs; scripts `preview-screenshots`, `release-pictures`, `ribbon-stills`

**Left on purpose:** comments that explain the move, and `/preview` in older phase notes, which record what was true then.

**Removed, the old site** (nothing reached these from any page, checked by following every import from `src/app`):
- `src/app/(site)/`: layout, homepage, `/error` page, link-preview picture
- Old components: `Header`, `Footer`, `Portfolio/*`, `ScrollReveal`, `ScrollToTop`, `ui/animated-shader-hero`, `bento-grid`, `card`, `gooey-text-morphing`, `mobile-text-cycler`
- Old styles: `tailwind.css`, `animate.css`, `star.css`, `prism-vsc-dark-plus.css` (`components.json` now points at `design-system.css`)
- The `swiper` package, used only by the old site
- Unused template pictures in `public/` (listed in `deferred.md` before)
- `tests/design-system/production-isolation.spec.ts` and its baseline: they protected the old homepage while both lived side by side. Replaced by `release-routes.spec.ts`: inline styles on every page, the redirects, the 404 page, the design system page, and a check without the flag

**Checks:**
- Types, lint and contrast check clean
- Build without the flag: every page 200, `/design-system` 404, redirects correct
- Full suite with the flag in three browsers at once: 1,031 passed, 63 failed, all timeouts from the overloaded computer. Each failed test re-run alone, one browser at a time: all 121 passed
- Looked at in the browser: the 404 page in dark, footer at the bottom on a tall screen; `/preview` lands on `/`

### Device walkthrough list (updated)

`phase-07/checks-for-robert.md` now covers the copper opening, the theme wave with Reduce Motion, Back after a theme change, the contact form's errors, and Firefox and Safari on a computer. The one real test email is an optional last item, sent by Robert himself to his own inbox. Open the branch's Vercel preview, signed in to Vercel.

### Release and rollback plan

Written, not started: [phase-08/release-plan.md](phase-08/release-plan.md). Release is one pull request into `main`; rollback is Vercel's Instant Rollback, or reverting the merge. Every step needs Robert's OK.

## Stage 8E.2: repository cleanup

Audit and approved cleanup recorded in [repository-cleanup.md](repository-cleanup.md): a broken picture script fixed,
the Node requirement corrected to 20.9, the shadcn CLI and 133 packages removed, dead files, code and a colour token
removed, a current docs index and a new [architecture page](../architecture.md). No change to what visitors see.
The README's new "How it's built" section and environment variable table were approved by Robert and added.

## Stage 8F: final checks (2026-12-21, on `3d0ecb4`)

### Checks

| Check | Result |
|---|---|
| Types, lint, contrast (58 pairs) | Clean |
| `npm audit` | 0 advisories |
| Production build without the preview flag | No warnings. Every page 200, `/design-system` 404 (`@flag-off` test passed) |
| Full suite with the flag, one browser at a time | Chromium 472 passed. Firefox 321 passed, 68 skipped. WebKit 318 passed, 71 skipped. **0 failed.** Skips are on purpose (Chromium-only checks, Chrome-only restore tests) |
| Travel test that failed once | Passed in all three browsers |

### Speed (Lighthouse 13.9.0, median of 3 runs, quiet computer)

| Page | Phone | Desktop | Phone LCP | Phone TBT | CLS |
|---|---|---|---|---|---|
| Homepage | 99 | 100 | 1.32 s | 25 ms | 0 |
| Liquid Mirror | 100 | 100 | 1.58 s | 1 ms | 0 |
| ERA Solutions LMS | 100 | 100 | 1.66 s | 0 ms | 0 |
| Legacy Leaders 7 | 99 | 100 | 1.88 s | 2 ms | 0 |
| Dark Horde | 100 | 100 | 1.73 s | 1 ms | 0 |
| Portfolio 2.0 | 99 | 100 | 1.88 s | 1 ms | 0 |

Every target met: phone 90+, desktop 95+, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1. Accessibility, best practices and SEO 100 on every page and both presets. Summary and the homepage reports: [8f/lighthouse/](phase-08/8f/lighthouse/summary.md).

**Tool version matters.** A first pass with Lighthouse 12.8.2, the version `scripts/lighthouse-median.mjs` was pinned to, gave phone scores of 86 to 90 and LCP of 3.6 to 4.1 s. The page behaved the same in both (Dark Horde first painted at about 0.2 s, after its scripts had loaded, as in Phase 07); 12.8.2's simulation then counts every script as delaying that paint. Removing the new opener-isolation header made no difference. Phase 07 recorded 13.9.0, so the runner is now pinned to it and the figures above are comparable with Phase 07's.

### Visual review

All seven pages (homepage, five case studies, 404) in dark and light, at 1440 px and 390 px: no broken layout, cut-off text, overflow or theme mismatch. The only console errors were the 404 page's own response. The Capabilities story checked at two scroll positions on desktop and phone. Sheets: [homepage](phase-08/8f/homepage-first-half.jpg), [case studies](phase-08/8f/case-studies.jpg), [Capabilities](phase-08/8f/capabilities.jpg). In full-page captures the scroll-pinned parts (Capabilities, the case study openings and walkthroughs) leave empty space; that is the capture, not the page.

### Not covered here

- Real phones, real Safari, screen readers: Robert's [device walkthrough](phase-07/checks-for-robert.md)
- The one real test email: done 2026-12-21: Robert sent one from the branch's Vercel preview; the page said "Message sent" and it arrived in his Gmail
- Policy reports from Chrome and Safari, and the firewall's traffic: after launch (`deferred.md`)

## Codex final audit and follow-up (2026-12-21)

- **Codex (independent):** audited `4fbab3b`: 94/100, approved with conditions, no P0 or P1 findings
- **Claude:** fixed P2-01 (`6c0a11b`) and P3-01 (`3d02cf7`); P2-02 not reproduced in 80 repeats; P3-02 deferred.
  Robert's clearance and certifications came after the audit (`eb48ffe`, `683c5de`, `dd842b8`, `07c1dd1`), and a
  contrast regression they caused was fixed (`39f9424`). Final full run: 1,117 passed, 3 failed and passed alone,
  141 skipped. Flag-off build passed
- **Robert:** device and screen reader walkthrough, Vercel settings by name, facts to confirm, release approval
- **Codex delta review:** `4fbab3b..7ab18f6` approved with conditions, 94/100, no new blockers. One P3, older than
  `4fbab3b`, deferred: Pause motion overlaps Download Résumé by about 6 px at 667 x 375 with Reduce Motion
- **Release candidate:** `7ab18f6`

Records: [audit and evidence](phase-08/8f/codex-final-audit.md), [readiness report](phase-08/8f/release-readiness.md),
[handoff to Codex](phase-08/8f/codex-handoff.md).

## After launch

- **Pause motion overlap fixed** (Codex delta review P3, at Robert's request): on a phone on its side with Reduce
  Motion, the control's note now sits beside the button, so the control no longer covers Download Résumé (was 6 px,
  now 16 px clear). New test in `tests/site/responsive.spec.ts` at eight sizes, motion on and off: red before the fix
  (Download Résumé: 6 px), green after in Chromium, Firefox and WebKit. The note's contrast over the copper: 8.3:1
  dark, 5.3:1 light
- **Node pinned to 24** (Vercel build warnings, 2026-12-21): `engines` `>=20.9` made Vercel ignore the project's Node 24.x
  setting and build and run on Node 26, upgrading on every new major. Now `24.x` in `package.json`, the lockfile and
  the README, matching the Vercel setting and every local test run. This clears both engine warnings, the
  "Node.js Version Override" notice and Node 26's `DEP0205` deprecation. Left: `npm warn Unknown env config
  "cache-dir"` comes from Vercel's build machines (the project has no `.npmrc`); harmless. Vercel's two
  recommendations (concurrent builds, skew protection) are optional and not taken
- **About moved below the hero** (Robert, 2026-12-22): page order Hero, About, Work, Capabilities, Experience,
  Development philosophy, Contact; header and footer links follow. A scroll-linked fade softens the hero's bottom edge
  as the copper leaves, so it hands over to the portrait without a straight line. In light theme the portrait is crisper, with a lighter tint and a side fade that stops before the text (Robert's request). A second pass narrowed its edge fade so the photo stays at full strength (light theme only). Assessment and results:
  `portfolio-2/narrative/stage-a-assessment.md`; baseline screenshots in `portfolio-2/narrative/baseline/`
- **Résumé v2** (Robert, 2026-12-22, after his manager's review: show the depth of the work more clearly). Two pages:
  a Technical strengths section; development work first, the Army role under Leadership experience; project bullets
  that show decisions and results; a Training projects section (the ERA Academy online store and help desk apps, from
  Robert's public repositories). Dates and claims unchanged: development experience starts in 2026 and is not
  presented as five years. Confirmed by Robert: several developers work on the LMS; he reviews pull requests outside
  the LMS; keep the Content Security Policy (report-only on this site) in the Security row. Lighthouse is claimed only
  where measured: Legacy Leaders 7 scored 100 in all four categories, phone and desktop, on 2026-12-22. Liquid Mirror
  (performance 79 to 97, accessibility 94) is not claimed until it is fixed. Added the same day from Robert's desktop projects: the Legacy Leaders 7 admin workspace (a working prototype on sample data, labelled as such), Warrior's Blood Coffee (an ERA Academy team project, five developers, Robert's 10 commits), and the barber shop and furniture sites in the one-line list of earlier sites. Source: `docs/private/resume/resume.html`
- **Open:** Liquid Mirror Lighthouse to 100, then add it to the résumé's Performance row. Trigger: when that site is next
  worked on
- **Résumé: full LMS work** (Robert, 2026-12-22; kept to two pages at his request, other entries shortened). The ERA Solutions entry now lists each LMS
  ticket with its honest status: Student Showcase (merged), staff review, finished-lesson access and the grading fix
  (in review), program setup (in progress, not yet pushed). Read from Robert's pull requests, branches and commits;
  the repository is private, so the résumé names no repository, ticket number, file or internal flag. Suite figures
  ("more than 2,000 unit tests and 1,000 database tests") are the team suite Robert runs, not tests he wrote alone.
  Revisit the statuses when those pull requests merge
