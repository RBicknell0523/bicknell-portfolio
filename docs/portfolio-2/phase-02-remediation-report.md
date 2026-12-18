# Portfolio 2.0, Phase 02: Remediation report

**Date:** 2026-12-17
**Branch:** `redesign/portfolio-2` on GitHub, with every fix from sections 21–23. Both hotfixes (`hotfix/webgl-fallback` `ac0052b`, `hotfix/next-16.5.2` `2f06719`) are **merged into `main` and deployed to production** (PRs 1 and 2, 2026-12-18)
**Updated:** 2026-12-18, after Codex's third re-review (87.5, of `20601c6`). **Section 25 covers mobile LCP, section 24 the third re-review, section 23 production.** Earlier sections are kept as the record at the time; outdated lines are marked.
**Scope:** authorized remediation items R1–R12. Phase 03 has **not** started.
**Evidence folder:** `docs/portfolio-2/evidence/phase-02-remediation/`
**Inputs:** Codex review (67.5) and `phase-02-remediation-assessment.md` (67.5)

---

## 1. Executive summary

**Result:** every P1 and P2 finding in the Phase 02 foundation is fixed and covered by automated tests in Chromium, Firefox and WebKit. The one exception is F06, the old homepage, which Phase 03 replaces.

**Weighted score:** **88.0 / 100**, up from 67.5. Below the 90 bar. The points held back are:
- Mobile lab LCP is 3.2 s against a 2.5 s target.
- The Next.js security patch is not live until it is pushed and merged (needs approval). *(Update 2026-12-18: merged and deployed, see section 23.)*
- Contact rate limiting is not in place yet (needs a hosting decision).
- There are no screen-reader or real-device checks.

**Recommendation:** ready for the independent Codex re-review. **Not yet ready for Phase 03.** Section 20 lists exactly what is left.

What changed, in one line each:
- **Security:** Next.js 16.2.6 → 16.5.2 on a separate hotfix branch. Production audit 62 → **2** findings, 0 critical.
- **Reliability:** theme and motion start safely when storage is blocked, JavaScript fails or hydration is late (F01, F02).
- **Accessibility:** contrast holds in every button state (F03), real focus outlines that survive Windows high contrast (A3), focus never hidden under the header (A4), clean pause control (F04).
- **Release safety:** `/design-system` returns 404 unless `ENABLE_DESIGN_PREVIEW=1` (F08).
- **Contact API:** server-side validation, size limits, header-injection blocking, safe errors (R10).
- **Dependencies:** 67 → 35 direct packages, 1,988 → 753 installed packages.
- **Tests:** a new Playwright suite. Final run: **300 passed, 0 failed**, plus 3 flag-off checks.
- **Performance:** found and fixed two LCP problems Lighthouse exposed: a 1.6 MB favicon and the hero waiting on hydration. Mobile Lighthouse Performance went from 74 to **91** (median of 5).

---

## 2. Repository and branch state

| Item | State |
|---|---|
| Working branch | `redesign/portfolio-2`, 24 local commits after `709c83f` (the assessment commit on GitHub), including the merge and the hotfix commit |
| Backup branch | `redesign/portfolio-2-backup` at `709c83f`, made before merging the hotfix |
| Hotfix branch | `hotfix/next-16.5.2`, one commit (`2f06719`) on top of `origin/main` (`bc9d14e`) |
| Remote | Nothing pushed since `709c83f`. `origin` has `main` and `redesign/portfolio-2`; no `development` branch |
| Working tree | Clean after the final commit |
| Toolchain | Node 24.14.0, npm 11.9.0, Next.js 16.5.2 (Turbopack), React 19.2.1, TypeScript 5.8.2, Tailwind 4.0.16 |
| Hosting (checked from response headers) | The live site is on Vercel |

### Local commits (oldest first)

| Commit | Item | Summary |
|---|---|---|
| `2f06719` | R1 | Security: upgrade Next.js 16.2.6 → 16.5.2 (on `hotfix/next-16.5.2`) |
| `b42d518` | R1 | Merge the hotfix into `redesign/portfolio-2` |
| `e79e60c` | R1 | Align `eslint-config-next` with 16.5.2 |
| `f236ea7` | Test infra | Playwright regression suite, config, runner, snapshots |
| `ca245dc` | R2 | Theme and motion start-up made fail-safe (F01, F02, F07, A1, A2, A5) |
| `e3c37ef` | R4 | Pause control: stable name, visible state, system-setting note (F04) |
| `a69800d` | R3, R8 | Separate button gradient, static contrast guard (F03) |
| `2673339` | R5 | Real focus outlines in shared UI primitives (A3) |
| `8ce303a` | R6 | Header sticky only where it fits; single-copy headings (A4, A6) |
| `748bf14` | R7 | `/design-system` gated behind `ENABLE_DESIGN_PREVIEW` (F08) |
| `d38c99c` | R10 | Server-side contact validation |
| `cf61c7e` … `1fb10ab` | R11 | Seven dependency-removal groups (one commit each) |
| `3221e10` | R11 | Nodemailer 7.0.13 → 10.6.7 |
| `05d0211` | R12 | Stop tracking `.claude/settings.local.json` (A7) |
| `48db4e4` | R9 | Phase 03 requirements, test guide, contrast doc fix |
| `7daa459` | Performance | Hero entrance starts at first paint; headline never hidden |
| `ed5da29` | Performance | Favicon 1.6 MB → 36 KB |
| `0dab1f3` | Evidence | This report, evidence, Lighthouse and screenshot scripts, F07 listener test |

---

## 3. Implementation summary

| Item | What was done |
|---|---|
| **R1** Next hotfix | Smallest version that patches every advisory affecting 16.x is **16.5.2**. 16.5.3 only backports non-security fixes. Upgraded on its own branch off `main`. `eslint-config-next` aligned. No `npm audit fix --force` |
| **R2** Theme and motion | New `safe-storage.ts` (memory first, storage when allowed). The head script runs each step in its own `try` and registers the 3 s failsafe first. One preference model: `paused = osReducedMotion \|\| userPaused`. One shared listener per media query. A no-JS CSS fallback follows the OS colour scheme |
| **R3** Button contrast | New `--metal-button` gradient with a capped highlight (`--cu-btn-hi`), used only by `btn-metal`. `--metal` stays for display type, limited to large text (24 px+, or 18.66 px+ bold). Docs corrected |
| **R4** Pause control | Stable name "Pause motion", `aria-pressed`, visible state word ("Playing" / "Paused"), Enter and Space, a note when the OS setting overrides it |
| **R5** Focus outlines | 8 primitives switched from `outline-none` + box-shadow ring to a 2 px outline with a 2 px offset in the ring colour |
| **R6** Header and headings | Header sticky only at ≥ 48rem wide **and** ≥ 32rem tall. `scroll-padding-top` from `--sticky-offset`. Masked headings render their text once |
| **R7** Preview gate | `notFound()` unless `ENABLE_DESIGN_PREVIEW=1` at build time. `.env.example` added (names only) |
| **R8** Contrast guard | `scripts/check-contrast.mjs` reads the real tokens (46 checks), runs in `npm run lint`. Rendered sampling in `contrast.spec.ts` |
| **R9** Phase 03 requirements | `phase-03-requirements.md`: WCAG 2.2 AA release blockers with a check for each |
| **R10** Contact | `src/lib/contact.ts` validation and safe message builder; route limits body size and handles bad JSON. Rate limiting evaluated, not added (section 8) |
| **R11** Dependencies | 32 unused packages removed in 7 checked groups, then Nodemailer upgraded on its own |
| **R12** Hygiene | `.claude/settings.local.json` untracked and ignored; local file kept; no history rewrite |
| Performance (found here) | Favicon downsampled; hero entrance moved to a first-paint CSS animation, with the headline never hidden |

---

## 4. Files changed

Compared with `709c83f`: 47 files, excluding the lockfile. The lockfile shrank by about 15,600 lines because of the removals.

| Area | Files |
|---|---|
| Theme and motion | `src/lib/safe-storage.ts` (new), `src/lib/theme-script.ts`, `src/lib/theme.ts`, `src/lib/motion.ts`, `src/app/(preview)/layout.tsx`, `src/components/motion/EntranceController.tsx`, `src/styles/motion.css` |
| Design tokens | `src/styles/design-system.css` |
| Preview page | `src/app/(preview)/design-system/page.tsx`, `src/components/motion/MaskLines.tsx`, `src/components/motion/KeywordRotator.tsx` |
| Shared UI (also used by the live site) | `src/components/ui/{badge,button,checkbox,input,navigation-menu,sheet,tabs,textarea}.tsx` (focus classes only), `pause-motion-button.tsx` |
| Contact | `src/lib/contact.ts` (new), `src/app/api/contact/route.ts` |
| Shared asset | `src/app/icon.png` (same image, 352×192, 36 KB) |
| Config and hygiene | `package.json`, `package-lock.json`, `.gitignore`, `.gitattributes` (new), `.env.example` (new), `playwright.config.ts` (new); `prisma.config.ts` and `.claude/settings.local.json` removed from git |
| Scripts | `scripts/check-contrast.mjs`, `scripts/e2e.mjs`, `scripts/lighthouse-median.mjs`, `scripts/evidence-screenshots.mjs` (all new) |
| Tests | `tests/helpers.ts`, `tests/README.md`, `tests/design-system/*.spec.ts` (7 specs), `tests/api/contact-route.spec.ts`, `tests/unit/contact.spec.ts`, 3 snapshot files |
| Docs | this report, `phase-03-requirements.md` (new), `phase-02.md` (one correction), `evidence/phase-02-remediation/*` |

---

## 5. Dependencies added, upgraded and removed

**Counts:**

| | Before (`709c83f`) | After |
|---|---|---|
| Direct dependencies | 50 | 22 |
| Direct dev dependencies | 17 | 13 |
| Installed packages (lockfile) | 1,988 | 753 |

**Added (dev only):**

| Package | Version | Licence | Why |
|---|---|---|---|
| `@playwright/test` | 1.66.1 | Apache-2.0 | Regression suite (authorized) |
| `axe-core` | 4.14.1 | MPL-2.0 | Accessibility rules, injected directly. Chosen over `@axe-core/playwright` to avoid an extra wrapper package. MPL-2.0 is file-level copyleft; it is used unmodified as a dev tool, so it has no effect on shipped code |

**Upgraded:**

| Package | From | To | Note |
|---|---|---|---|
| `next` | 16.2.6 | 16.5.2 | Security (R1) |
| `eslint-config-next` | 16.2.6 | 16.5.2 | Kept in step with Next |
| `nodemailer` | 7.0.11 range (7.0.13 installed) | 10.6.7 | SMTP command-injection advisories. Breaking changes checked: Node ≥ 20 (already the `engines` value), `NoAuth` error renamed (unused), TLS checks on remote fetches (none used) |
| `@types/nodemailer` | 6.4.x | 8.0.2 | Matches Nodemailer 10 |

**Removed (each group: no imports, dynamic imports, config, scripts or peers):**

| Group | Commit | Packages | Installed packages removed |
|---|---|---|---|
| 1 Auth | `cf61c7e` | next-auth, @next-auth/prisma-adapter, bcrypt, @types/bcrypt | 40 |
| 2 Prisma | `13ab5df` | prisma, @prisma/client, @prisma/adapter-pg, dotenv, plus the dead `prisma.config.ts` (it pointed to a schema that doesn't exist) | 53 |
| 3 Sanity | `01ee27b` | sanity, next-sanity, @sanity/image-url, @portabletext/react, styled-components | 857 |
| 4 Services | `2a2dc0d` | openai, stripe, axios | 20 |
| 5 Markdown | `8b01313` | gray-matter, remark, remark-html, remark-prism, remark-slug, prismjs, @types/prismjs, @types/remark-prism | 199 |
| 6 UI widgets | `083c608` | react-hot-toast, react-share, react-infinite-scroll-component, fslightbox-react, @types/fslightbox-react | 11 |
| 7 Validation | `1fb10ab` | zod, @hookform/resolvers, autoprefixer (PostCSS config uses only `@tailwindcss/postcss`) | 6 |

**Deliberately kept:**
- `react-hook-form`: only `ui/form.tsx` uses it, and nothing imports that file yet. Kept for the Phase 03 contact form. Revisit in Phase 06 cleanup if it's still unused.
- `postcss`: required by `@tailwindcss/postcss`.

---

## 6. Original findings and resolution status

| Finding | Original severity | Remediation | Regression test | Result | Remaining risk |
|---|---|---|---|---|---|
| **F01** Storage failure hides content | P1 | R2: failsafe registered first; each head-script step isolated; safe storage | `progressive-enhancement.spec.ts` (4 storage cases × failed hydration; late hydration), `theme.spec.ts` blocked storage | **Resolved and verified** (3 browsers) | None known |
| **F02** Pause overridden by OS change | P1 | R2: `paused = osReduced \|\| userPaused`; user choice kept across OS changes and reloads | `motion.spec.ts` "user pause survives the OS setting changing", persistence tests | **Resolved and verified** (3 browsers) | None known |
| **F03** Light copper button contrast | P1 | R3: `--metal-button` with capped highlight; R8 guard | `contrast.spec.ts` (rest, 6 hover frames, focus, hover+focus, active, both themes); `check-contrast.mjs` | **Resolved and verified**. Light minimum 5.10:1 (was 4.10), dark 4.81:1 | Disabled state is exempt under WCAG 1.4.3; it stays readable at 50% opacity but isn't held to 4.5:1 |
| **F04** Pause control semantics | P2 | R4 | `accessibility.spec.ts` pause control; `motion.spec.ts` reduced-motion note | **Resolved and verified** | No screen-reader spot check yet |
| **F05** Dependency vulnerabilities | P2 (P1 for `main`) | R1 hotfix, R11 removals, Nodemailer 10 | Build, lint, tsc and unit tests after every group; audit after every group | **Partially resolved.** Production audit 62 → 2 (0 critical). **The live site still runs 16.2.6** until the hotfix is pushed and merged | Remaining production findings are build-time only (section 15). Live patch needs approval |
| **F06** Old homepage without JS, axe issues | P2 (pre-existing) | Not patched: Phase 03 replaces the homepage. Acceptance criteria written (R9) | Criteria B1–B10 in `phase-03-requirements.md`; Lighthouse still shows the old page's issues (A11y 91) | **Deferred with justification** | Live homepage stays inaccessible without JS until Phase 03 ships |
| **F07** Repeated media-query listeners | P3 | R2: one module-level listener per query, attached on the first subscriber and removed with the last | `motion.spec.ts` counts `change` listeners: exactly 1 per query | **Resolved and verified** | None known |
| **F08** Preview route exposed | P2 | R7 build-time gate | `production-isolation.spec.ts` `@flag-off` (404) and flag-on (200, `noindex`), on two separate builds | **Resolved and verified** | Vercel deployment protection for previews not configured (hosting change, needs approval) |

---

## 7. Additional findings and resolution status

| Finding | Original severity | Remediation | Regression test | Result | Remaining risk |
|---|---|---|---|---|---|
| **A1** Blocked storage disables reduced motion | P1 | R2 | `progressive-enhancement.spec.ts` "reduced motion: motion stays paused" × 4 storage cases | **Resolved and verified** | None known |
| **A2** "Play" under OS reduce shows playing while motion stays off | P1 | R2 + R4: control disabled with an explanation under OS reduce | `motion.spec.ts` reduced motion before load | **Resolved and verified** | None known |
| **A3** Focus lost in forced colours | P2 | R5 real outlines | `accessibility.spec.ts` forced colours; `production-isolation.spec.ts` homepage field in forced colours | **Resolved and verified** in Chromium emulation | Firefox and WebKit can't emulate forced colours in Playwright; real Windows high-contrast not tried |
| **A4** Sticky bar covers focus at zoom | P3 | R6 | `accessibility.spec.ts` focus not obscured at 100, 150, 200 and 400%, at 639 and 641 px; `#controls` anchor | **Resolved and verified** | Phase 03 header must repeat this (requirement H1, B5) |
| **A5** No-JS / blocked storage always dark | P3 | R2 CSS fallback + safe storage | `progressive-enhancement.spec.ts` JS off follows the OS; `theme.spec.ts` blocked storage | **Resolved and verified** | None known |
| **A6** Masked headings duplicate copied text | P3 | R6: text rendered once | `accessibility.spec.ts` A6 test (accessible name and copied text equal visible text) | **Resolved and verified** | None known |
| **A7** `.claude/settings.local.json` tracked | P3 | R12 | `git check-ignore` confirms the rule | **Resolved and verified** | Older commits still contain the file. Its keys were checked (permission rules only, no credentials), so no history rewrite |

### New findings during remediation

| ID | Severity | Finding | Status |
|---|---|---|---|
| N1 | P2 | `src/app/icon.png` was 1.6 MB, requested at high priority on every page (live site too). It cost ~8 s of simulated mobile LCP | **Resolved and verified** (`ed5da29`) |
| N2 | P2 | The hero headline, the LCP element, stayed hidden until React hydrated. The spec says not to gate hero content on motion | **Resolved and verified** (`7daa459`); red/green test |
| N3 | P3 | `npm run lint` is broken on `main`: `next lint` no longer exists in Next 16 | Fixed on `redesign/portfolio-2` (`eslint .`); left on `main` to keep the hotfix minimal |
| N4 | P3 | Build warns "Edge Runtime is deprecated" (the OG image route) | **Deferred**: Phase 06 cleanup |
| N5 | P3 | 14 inline Next.js data scripts mean a hash-only CSP can't cover the page | **Deferred**: Phase 06 security (needs a nonce strategy) |
| N6 | P3 | `integrations.config.tsx` is a dead template file (not imported) | **Deferred**: Phase 06 cleanup |
| N7 | Env | Firefox and full Chromium can't start from a path containing an apostrophe on this machine | Worked around (copies under `C:\Users\Public\playwright-browsers`); documented in `tests/README.md` |

---

## 8. Security hotfix status

| Item | State |
|---|---|
| Branch | `hotfix/next-16.5.2`, commit `2f06719`, based on `origin/main` `bc9d14e`. **Pushed to GitHub** for review (correction: this report first said local only). Not merged into `main`, not deployed |
| Change | `next` `^16.2.6` → `^16.5.2`. Lockfile changes are inside Next's own tree: 40 updated (sharp and `@img/*` binaries, `@next/swc-*`, `@next/env`, `@swc/helpers`, `nanoid`, `postcss`, `semver`), 14 added (`@next/safe-image-optimization*`, sharp wasm), 1 removed (Next's nested `postcss`) |
| Checks on `main` + hotfix | Build passes; tsc passes; lint was already broken on `main` (N3). Homepage, image optimisation (200 image/webp), OG image (200 image/png), shader (WebGL animates), contact (400 on empty and missing fields, no valid payload sent), console clean |
| Audit | `main` full 80 → 77; production 62 → 59 (critical 5 → 4). `next` no longer listed |
| Exposure on Vercel today | Image-optimizer, HEAD and distDir advisories apply to self-hosted sites only. The OG SVG advisory needs attacker-controlled SVG input (this image is static). `use cache` and Server Actions aren't used. So exposure is limited, but the live site still runs an affected version |
| In the redesign branch | Merged locally (`b42d518`). Backup `redesign/portfolio-2-backup` made first |
| To ship (needs approval) | 1. Push `hotfix/next-16.5.2`. 2. PR into `main` (the repo has no `development` branch), merge, and let Vercel deploy. 3. Merge `main` into `redesign/portfolio-2` again. It merges cleanly because the commit is already there. *(Update 2026-12-18: merged and deployed, see section 23.)* |

### Contact form rate limiting (R10 evaluation)

An in-memory limiter is not added. Vercel runs separate short-lived instances, so a counter in memory doesn't hold across requests.

| Option | Infrastructure | Cost | Fit |
|---|---|---|---|
| Honeypot field + minimum time-to-submit | None | None | Good first layer; belongs in the Phase 03 form |
| Vercel Firewall rate-limit rule on `/api/contact` | Vercel project setting | Plan-dependent (not verified) | Best fit for this host; hosting change, **needs approval** |
| Hosted store (e.g. Upstash Redis) | New service | Free tier may apply (not verified) | Works anywhere; new infrastructure, **needs approval** |
| Cloudflare Turnstile / CAPTCHA | Third-party script | Free tier | Adds friction and a third-party script |

**Recommendation:** honeypot plus time check in the Phase 03 form (requirement C6). Add a Vercel Firewall rule before release (Phase 06/07), with Robert's approval.

---

## 9. Theme architecture verification

| Behaviour | Test | Result (Chromium / Firefox / WebKit) |
|---|---|---|
| System follows OS dark and light | `theme.spec.ts` | Pass / pass / pass |
| Explicit dark and light, with matching `theme-color` | `theme.spec.ts` | Pass / pass / pass |
| Choice persists across reload | `theme.spec.ts` | Pass / pass / pass |
| 7 rapid clicks end in a consistent state | `theme.spec.ts` | Pass / pass / pass |
| OS change followed on System, ignored after an explicit choice | `theme.spec.ts` | Pass / pass / pass |
| Invalid stored value falls back to System | `theme.spec.ts` | Pass / pass / pass |
| Local, session or both storages blocked | `theme.spec.ts` | Pass / pass / pass |
| Correct theme on first paint, before React | `theme.spec.ts` | Pass / pass / pass |
| JavaScript disabled follows the OS | `progressive-enhancement.spec.ts` | Pass / pass / pass |
| One `prefers-color-scheme` listener | `motion.spec.ts` (F07) | Pass / pass / pass |

**CSP:** the inline theme script's hash is `sha256-ePefFveVO7aOBF/Vd/FyESbufhgMlUpakHNLGux/poI=`, taken from the served HTML of the production build. Any change to `theme-script.ts` changes it. Next also inlines 14 data scripts, so a strict CSP will need nonces (N5).

---

## 10. Motion architecture verification

| Behaviour | Result (all 3 browsers) |
|---|---|
| OS reduced motion before load: paused, control disabled with a reason, keyword still | Pass |
| OS reduce turned on then off with no user choice: motion resumes | Pass |
| User pause survives the OS setting changing (F02) | Pass |
| Pause and resume each persist across reload; stored pause applied before React | Pass |
| Session storage blocked: pause still works | Pass |
| Keyword rotates, one visible word; stops in a hidden tab | Pass |
| Metal sheen follows the effective state | Pass |
| Hero entrance completes without JavaScript chunks, before the 3 s failsafe | Pass |
| Hero headline fully opaque on every frame from first paint | Pass |
| Toggling OS reduced motion after the entrance doesn't replay it | Pass |
| Late hydration (5 s): no hide and no replay | Pass |
| One `prefers-reduced-motion` listener | Pass |

**Design note for review:** the hero headline now rises 14 px without fading (`data-enter="rise"`). Before, it faded and rose. The eyebrow, intro and buttons keep the fade, and the timing offsets are unchanged. This keeps Concept D's entrance but stops it from hiding the LCP element. Robert should confirm it looks right.

---

## 11. Accessibility results

| Check | Result |
|---|---|
| axe-core (WCAG 2.2 A/AA rules), dark and light, 390 and 1440 px | 0 violations, all 3 browsers |
| Every keyboard stop: real outline ≥ 2 px, ≥ 3:1 against its background | Pass, all 3 browsers |
| Forced colours: focus outline remains | Pass (Chromium emulation) |
| Focus not obscured at 100, 150, 200 and 400% zoom; 639 and 641 px | Pass, all 3 browsers |
| Heading order, form labels, targets ≥ 24 px at 390 px | Pass, all 3 browsers |
| Pause control name, `aria-pressed`, visible state, Enter and Space | Pass, all 3 browsers |
| Button contrast in every state (rendered pixels) | Light ≥ 5.10:1, dark ≥ 4.81:1 |
| Static token contrast (46 checks) | All pass (`evidence/.../contrast-static.txt`) |
| Lighthouse Accessibility | `/design-system` 100; old homepage 91 (F06) |

**Not verified (no claim made):**
- Screen readers (NVDA, VoiceOver).
- Real Windows high-contrast mode.
- Touch devices.

Automated checks catch a subset of WCAG issues; they are not proof of conformance.

---

## 12. Responsive and cross-browser results

**Widths:** 320, 390, 639, 640, 641, 768, 1024, 1440 and 1920 px, in both themes and all 3 browsers. At each width:
- No horizontal overflow.
- No clipped `h1` / `h2`.
- Grid has 4, 8 or 12 columns at the right breakpoints.
- Container ≤ 1440 px.

**Other checks:**
- Reflow at 200% and 400%: pass in all 3 browsers.
- Keyword swaps add 0 layout shift.
- Late fonts (2.5 s delay) keep CLS < 0.1 (Chromium only; the layout-shift API is Chromium-only).

**Browsers:**
- Chromium build 1260 (Chrome for Testing 161).
- Firefox 162.0.1 (build 1589).
- WebKit 27.2 (build 2413).
- All are Playwright builds on Windows 11. No physical phones or real Safari.

**Screenshots** (`evidence/phase-02-remediation/screenshots/`):
- 390 and 1440 px in both themes.
- Focused copper controls.
- Forced colours.
- The unchanged live homepage.

---

## 13. Performance results

**Lab data only**, from `scripts/lighthouse-median.mjs`:
- Lighthouse 12.8.2 on Chrome for Testing 161.
- `next start` production build.
- Median of 5 runs.
- Mobile profile: 4× CPU slowdown, 150 ms RTT, 1.6 Mbps.

No field data exists for the new design, because it isn't deployed.

| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/design-system` | mobile | **91** | 100 | 100 | 50* | **3.21 s** | 0 | 172 ms |
| `/design-system` | desktop | **100** | 100 | 100 | 50* | 0.62 s | 0 | 20 ms |
| `/` (old homepage) | mobile | 91 | 91 | 100 | 100 | 3.44 s | 0 | 0 ms |
| `/` (old homepage) | desktop | 92 | 91 | 100 | 100 | 0.77 s | 0 | 223 ms |

\* SEO 50 is expected: the preview is deliberately `noindex` and has no meta description.

**Before the two performance fixes**, same method:

| Page | Mobile Perf | Mobile LCP | Desktop Perf |
|---|---|---|---|
| `/design-system` | 74 | 10.96 s | 92 |
| `/` | 75 | 11.18 s | 82 |

**Against the targets:**

| Target | Result |
|---|---|
| Performance ≥ 90 | **Met**: 91 mobile, 100 desktop |
| Accessibility 100 | **Met** on `/design-system` |
| Best Practices ≥ 95 | **Met**: 100 |
| SEO ≥ 95 | n/a for a `noindex` preview |
| CLS ≤ 0.1 | **Met**: 0 |
| LCP ≤ 2.5 s | **Met on desktop** (0.62 s). **Not met on mobile** (3.21 s simulated) |

**Mobile LCP in detail:**
- In the throttled trace, the real LCP is 0.46 s, the same as first paint.
- The simulated 3.2 s comes from what loads early on a slow-4G link: the React/Next runtime chunks (about 116 KB) and two variable fonts (about 104 KB).
- Next levers: subset or trim the Big Shoulders `opsz` axis, and check whether Inter needs every weight. Both touch the approved typography, so they're deferred to the Phase 06 performance pass for a decision. *(Update: wrong lever. Fonts are a small part; see section 25.)*

Raw reports are in `evidence/phase-02-remediation/lighthouse/` (median run per page and preset, plus `summary.json` with every run).

---

## 14. Build, lint and TypeScript results

| Check | Command | Result |
|---|---|---|
| Production build (preview on) | `ENABLE_DESIGN_PREVIEW=1 npx next build` | Pass. One warning: Edge runtime deprecated (N4) |
| Production build (preview off) | `npx next build` | Pass; `/design-system` renders the 404 page |
| Lint | `npm run lint` (ESLint + contrast check) | Pass |
| TypeScript | `npx tsc --noEmit` | Pass |
| These ran after every R11 group | lint, tsc, build, unit tests | All passed each time |

---

## 15. Dependency audit comparison

| Point | Full: total (critical / high / moderate / low) | Production: total (critical / high / moderate / low) |
|---|---|---|
| `main` baseline, Next 16.2.6 | 80 (6 / 33 / 37 / 4) | 62 (5 / 27 / 26 / 4) |
| Hotfix, Next 16.5.2 | 77 (5 / 31 / …) | 59 (4 / 25 / 26 / 4) |
| Redesign after merge + test tools | 72 (5 / 31 / 32 / 4) | 59 (4 / 25 / 26 / 4) |
| After group 1 Auth | 70 | 57 (3 critical) |
| After group 2 Prisma | 66 | 53 |
| After group 3 Sanity | 33 | 15 (0 critical) |
| After group 4 Services | 30 | 11 |
| After group 5 Markdown | 25 | 5 |
| After groups 6–7 | 25 | 3 |
| **After Nodemailer 10 (final)** | **24 (2 / 11 / 10 / 1)** | **2 (0 / 1 / 1 / 0)** |

Codex's original counts (75 / 62) differ slightly from the 80 baseline because advisories were published in between; the production figure matched.

**Remaining production findings:**

| Package | Severity | Path | Exposure |
|---|---|---|---|
| `source-map-js` | high | `next` → `postcss` | Runs at build time only; not reachable from requests |
| `baseline-browser-mapping` | moderate | `next` | Build-time only |

**Remaining full-tree criticals (dev only, never shipped):**
- `cross-spawn`, via `eslint` and the `shadcn` CLI.
- `proxy-addr`, via `shadcn` → MCP SDK → `express`.

A non-forced `npm audit fix` would update these within their semver ranges. Deferred to keep this lockfile change reviewable. Trigger: the next dependency-maintenance commit, before Phase 06.

Details: `evidence/phase-02-remediation/audit-after.json`.

---

## 16. Production isolation verification

| Check | Result |
|---|---|
| Live homepage: title, `h1`, dark class, no design-system token leak, body font unchanged, no console errors | Pass, all 3 browsers |
| Homepage control styles (colour, background, border, radius, font, padding, height) | Identical to the snapshot taken **before** R5, all 3 browsers |
| Homepage form fields keep a visible focus outline, including forced colours | Pass |
| `/design-system` with the flag: 200 and `noindex` | Pass |
| `/design-system` without the flag: 404, homepage still 200 | Pass, on a separate build |

**Intended changes to the live site** (visible after a merge, not before):
- Focus indicators on shared controls are now real outlines instead of box-shadow rings. They look the same in normal mode and now also show in high contrast.
- The favicon file is smaller but looks the same.
- Contact validation is stricter. Messages over 5,000 characters, or names with line breaks, now get a clear 400 error.

**Preview setup:**

| Environment | Setting |
|---|---|
| Local | `ENABLE_DESIGN_PREVIEW=1` in `.env.local`, or in the build command |
| Vercel Preview deployments | Set `ENABLE_DESIGN_PREVIEW=1` for the Preview environment only, and enable Vercel Deployment Protection. **Hosting change: needs approval** |
| Vercel Production | Leave unset; the route returns 404 |
| Phase 06 cleanup | Delete the `(preview)` route group and the flag once Phase 03–05 replace it |

---

## 17. Regression test results

**Final run (on the final commit):**
- `npm run test:e2e`: **300 passed, 8 skipped, 0 failed, 0 flaky** on the preview build.
- Flag-off build: **3 passed**.
- Per-spec and per-browser table: `evidence/phase-02-remediation/test-matrix.md`.

The 8 skips are by design. They need Chromium-only APIs:
- Forced-colours emulation (2 tests per browser).
- The layout-shift observer (2 tests per browser).

**Red baseline:** the suite was written first and run against the unfixed code. It failed exactly where the findings said it would (F01–F04, A1–A6). Each fix turned its tests green. The hero-hydration test was also confirmed red on the old code.

**How to reproduce:** see `tests/README.md`.
- Command: `npm run test:e2e`.
- On this Windows profile, first set `PW_FIREFOX_EXECUTABLE`.
- Contact tests never send email: unit tests use a fake sender and `jsonTransport`; HTTP tests only post invalid payloads.

---

## 18. Before-and-after weighted scoring

Overall = Σ(score / 10 × weight).

| Category | Weight | Codex | Claude (assessment) | **After** | Weighted |
|---|---|---|---|---|---|
| Design-system architecture | 20% | 8 | 8 | **9** | 18.0 |
| Theme implementation | 15% | 6 | 6 | **9** | 13.5 |
| Motion architecture | 15% | 6 | 5 | **9** | 13.5 |
| Accessibility | 15% | 6 | 6 | **9** | 13.5 |
| Responsive design and typography | 10% | 7 | 8 | **9** | 9.0 |
| Performance | 10% | 7 | 7 | **8** | 8.0 |
| Maintainability and code quality | 5% | 8 | 8 | **9** | 4.5 |
| Build, dependencies and security | 5% | 5 | 6 | **7** | 3.5 |
| Production isolation | 5% | 8 | 8 | **9** | 4.5 |
| **Total** | 100% | **67.5** | **67.5** | | **88.0** |

### Per category

**Design-system architecture (8 → 9)**
- Evidence: buttons and display type now have separate ramps; the token contrast check fails the build on drift; the preview is gated; axe 0.
- Deducted: no Phase 03 surface has used the system yet, so reuse at scale is unproven.
- Not verified: real-content usage.

**Theme (6 → 9)**
- Evidence: 13 tests per browser covering storage failure, no JS, first paint, OS changes and persistence, plus a single listener.
- Deducted: no nonce/CSP strategy yet (N5); no real devices.
- Not verified: CSP under a deployed header.

**Motion (5 → 9)**
- Evidence: one preference model, 11 tests per browser, hero never gated.
- Deducted: no screen-reader or real-device checks; the shader fallback path wasn't part of this phase.
- Not verified: physical devices, WebGL-off runs.

**Accessibility (6 → 9)**
- Evidence: axe 0 across 2 themes × 2 widths × 3 browsers; outline contrast measured; zoom matrix; rendered button contrast in all states.
- Deducted: no screen readers; forced colours only emulated in Chromium.
- Not verified: NVDA / VoiceOver, real high-contrast mode, touch.

**Responsive and typography (8 → 9)**
- Evidence: 9 widths × 2 themes × 3 browsers; 400% reflow; font-swap CLS.
- Deducted: no physical phones; WebKit isn't real Safari.
- Not verified: iOS Safari.

**Performance (7 → 8)**
- Evidence: Lighthouse medians (91 mobile, 100 desktop), CLS 0, observed LCP 0.46 s.
- Deducted: **mobile lab LCP 3.21 s misses the 2.5 s target**; no field data; bundle not analysed further.
- Not verified: field INP, real networks.

**Maintainability (8 → 9)**
- Evidence: small typed modules; 300 automated checks; tests documented; contrast guard in lint.
- Deducted: the suite takes about 4 minutes end to end (two builds); Firefox needs a machine-specific workaround.
- Not verified: CI (none configured; adding it is new infrastructure).

**Build, dependencies and security (6 → 7)**
- Evidence: Next patched; production audit 62 → 2 with no criticals; 32 packages removed; contact validated; Nodemailer 10.
- Deducted: **the patch isn't live** until push and merge; no rate limiting; dev-tool criticals remain; `main` lint still broken. *(Update 2026-12-18: merged and deployed, see section 23.)*
- Not verified: Vercel build of the new lockfile.

**Production isolation (8 → 9)**
- Evidence: gate verified on two builds; homepage styles match the pre-change snapshot in 3 browsers.
- Deducted: Vercel preview protection isn't configured; shared primitives did change (focus only, intended).
- Not verified: a Vercel Preview deployment.

---

## 19. Remaining risks and deferred items

| Item | Risk | Revisit when |
|---|---|---|
| ~~Next 16.5.2 not live~~ | **Closed:** merged and deployed 2026-12-18 (PR 2) | — |
| Simulated mobile LCP 3.22 s | Still misses 2.5 s in Lighthouse's simulation; 1.06–1.44 s when the slow network is applied (section 25) | Phase 03 hero on a real phone, then field data after launch |
| `experimental.inlineCss` | Experimental Next.js flag | Every Next.js upgrade (the test in section 25 fails if it stops working) |
| Final Lighthouse Perf scores with inlined CSS | Not yet measured on an idle machine | Next Lighthouse run, before Phase 03 starts |
| Critical audit findings on `main` (cross-spawn, next-auth, tar, vite) | Unassessed exposure on the live site's dependency tree | Robert's decision (section 23): a short exposure check now, or the pre-Phase 06 dependency work |
| Contact rate limiting | Form can be spammed | Phase 03 form (honeypot + time check); Vercel Firewall rule at release, with approval |
| Vercel preview protection | Preview URLs public if the flag is set there | Before the first preview deployment with the flag; needs approval |
| CSP nonces | No CSP header yet | Phase 06 security |
| Dev-tool advisories (`npm audit fix`, non-forced) | Dev machine only | Next dependency-maintenance commit, before Phase 06 |
| Edge runtime warning (OG route) | Future Next removal | Phase 06 cleanup |
| `integrations.config.tsx`, `ui/form.tsx` + `react-hook-form` | Dead or unused code | Phase 06 cleanup (form.tsx: after Phase 03 decides) |
| Old homepage (F06) | Inaccessible without JS | Phase 03 delivery |
| `main` lint script | `npm run lint` fails on `main` | When the redesign branch merges, or a separate small fix if Robert wants it sooner |
| Screen readers, real devices, real Safari | Engine- or AT-specific issues | Phase 06 test matrix |
| Firefox/Chromium apostrophe-path workaround | Test runs need `PW_FIREFOX_EXECUTABLE` on this machine | When Playwright's browser builds change |
| Hero headline motion change | Small change to approved Concept D motion | Robert's visual review (section 10) |
| WebGL fallback keeps `animate-gradient-bg` | The desktop fallback is the animated mobile gradient, not strictly static (Codex, non-blocking) | Phase 03 hero rebuild, which replaces this component |
| Shader starts from the width at mount | Resizing mobile → desktop can show an uninitialised canvas; desktop → mobile keeps rendering hidden (pre-existing, Codex non-blocking) | Phase 03 hero rebuild |
| Contact body buffered before the byte check when Content-Length is absent | Up to the platform's request limit is read into memory (Codex hardening suggestion) | Phase 03 form work, or a Vercel Firewall body-size rule at release (needs approval) |

---

## 20. Phase 03 readiness recommendation

**Ready for the Codex re-review. Not yet ready for Phase 03.**

| Approval criterion | Status |
|---|---|
| No unresolved P0 | Met |
| No unresolved P1 | Met in the foundation. F05 is partially resolved: the fix exists but isn't live. *(Update 2026-12-18: merged and deployed, see section 23.)* |
| P2s resolved or deferred to a named phase | Met (F06 → Phase 03) |
| Production build | Met |
| Lint | Met |
| TypeScript | Met |
| Automated regression tests pass | Met (300 / 0 failed, plus 3) |
| Chromium, Firefox and WebKit verification | Met (Playwright builds) |
| Dark, light and system themes | Met |
| Reduced motion | Met |
| Motion pause persistence | Met |
| Storage failure recovery | Met |
| JavaScript disabled | Met |
| Failed hydration recovery | Met |
| Metal button contrast in all states | Met |
| Forced-colours focus | Met (Chromium emulation) |
| Responsive layouts | Met |
| Zoom and reflow | Met |
| Production isolation | Met |
| Preview-route safeguards | Met (build gate); Vercel protection pending approval |
| Dependency risks documented and addressed | Met |
| No known unresolved critical production security exposure | **Not met** until the hotfix is live (limited exposure on Vercel). *(Update 2026-12-18: merged and deployed, see section 23.)* |
| Performance measurements documented | Met |
| Weighted score ≥ 90 | **Not met: 88.0** |
| Independent Codex re-review | **Pending** |
| Robert's explicit Phase 03 approval | **Pending** |

**Shortest path to approval:**
1. Robert approves pushing `hotfix/next-16.5.2` and merging it into `main`. That closes the production security item and lifts Build/security.
2. Codex re-reviews this branch.
3. Robert decides on the mobile LCP gap: fix it now (font subsetting) or accept it as a Phase 06 exception. Either way it should be an explicit decision, not a silent pass.

---

## 21. Re-review addendum (after Codex's re-review, 84.5)

**Codex verdict:** changes required, 84.5. Codex lowered Motion, Accessibility and Maintainability from 9 to 8 and found one P1 on the live site.

**Result of this pass:** every finding was reproduced first, then fixed. Each fix has a regression test, and each test was proven to fail on the code before the fix.

### Findings and status

| Finding | Severity | Reproduced | Fix | Guard | Status |
|---|---|---|---|---|---|
| Live homepage crashes without WebGL2 | P1 | Yes. Chromium with WebGL off shows "This page couldn't load" (`createShader` on null) | `hotfix/webgl-fallback` (`ac0052b`, off `main`): the shader hook falls back to the existing static gradient when WebGL2 is missing, shaders fail, or the context is lost | `production-isolation.spec`: homepage with WebGL blocked shows h1, contact form and gradient, with no page errors (3 browsers) | **Fixed and pushed. Not live** until merged into `main` (needs approval). *(Update 2026-12-18: merged and deployed, see section 23.)* |
| Metal button hover slide overridden | P2 | Yes. `transition-colors` replaced the 700ms slide; the fill jumped (Chromium, WebKit) | New `src/lib/transitions.ts` (colour-only list). Metal variant has no transition utility, so `btn-metal`'s slide wins | `contrast.spec` asserts the slide is running mid-hover before sampling frames | **Fixed and verified** |
| Header covers focus at 768px with reduced motion | P2 | Yes. Header 140px against 96px scroll padding; Name field behind it | `StickyHeaderOffset` sets the scroll padding to the measured header height + 16px (6rem stays as the no-JS default) | New matrix: 768 / 900 / 1024 / 1440px, both motion settings, fragment + Shift+Tab sequence and every tab stop | **Fixed and verified** |
| Focus outline colour fades in (WebKit contrast) | P2 | Yes. `outline-color` was part of every colour transition | Removed from all six primitives (button, badge, nav trigger, tabs, theme toggle, pause control) via the shared list | Outlines measured one frame after focus, and must have no `outline-color` transition | **Fixed and verified** |
| Email check: rejects `o'brien@…`, accepts `a@example..com` and similar | P2 | Yes, all cases | RFC 5321 dot-atom local part (max 64) and hyphen-safe domain labels with an alphabetic or punycode top-level domain | 16 new unit cases | **Fixed and verified** |
| Size limit compares characters to a byte limit | P2 | Yes. 40 KB of "é" passed | The route measures `arrayBuffer().byteLength` | API test: a streamed 34 KB multibyte body with no Content-Length gets 413 | **Fixed and verified** |
| Snapshots are Windows-only | P3 | Yes. Only `-win32` files existed | One JSON baseline recorded from the `main` build. Colours are normalised to RGBA and compared within ±2/255; sizes within ±0.5px | Same test in 3 browsers | **Fixed. Linux not verified** (no Linux machine here) |
| Report said the hotfix was local | Doc | Yes | Corrected in the header and section 8 | — | **Fixed** |

### Commits (after `85c2ab8`, all pushed)

| Commit | Summary |
|---|---|
| `ac0052b` | (`hotfix/webgl-fallback`) WebGL2 fallback on the live homepage |
| `2ad4f3e` | Merge the hotfix into `redesign/portfolio-2`. Backup `redesign/portfolio-2-backup` moved to `85c2ab8` first |
| `1ba42aa` | Metal hover slide restored; focus outlines instant |
| `72ae790` | Measured sticky-header scroll padding |
| `35f5672` | Email check and byte-accurate body limit |
| `030f5b6` | Portable homepage baseline; WebGL regression test |
| (this commit) | Report addendum |

### Verification

- **Red check:** the pre-fix source (`85c2ab8`) was built and tested against the new tests. 18 failed, covering every finding above.
- **Hotfix on `main`:** production build and tsc pass. Chromium and Firefox with WebGL off render the full page with no errors. With WebGL on, the shader runs as before.
- **Full matrix on `redesign/portfolio-2`:**
  - **344 passed, 0 failed, 8 skipped** (the same intentional skips as before), plus 3 flag-off checks.
  - Chromium, Firefox and WebKit.
  - tsc passes, lint passes, and all 46 contrast checks pass.
- **Not verified:** a Linux run. Codex's first Linux run had 297 passed, 6 failed and 8 skipped. Correction (second re-review): three of the six failures were the Windows-only snapshots; the others were the Firefox WebGL crash and the WebKit focus-contrast fade.

### Rescoring

The three categories Codex lowered are back to 9: the reasons for each deduction are fixed and tested. The other categories are unchanged.

| Category | Weight | Codex re-review | **After this pass** | Weighted |
|---|---|---|---|---|
| Design-system architecture | 20% | 9 | 9 | 18.0 |
| Theme implementation | 15% | 9 | 9 | 13.5 |
| Motion architecture | 15% | 8 | **9** | 13.5 |
| Accessibility | 15% | 8 | **9** | 13.5 |
| Responsive design and typography | 10% | 9 | 9 | 9.0 |
| Performance | 10% | 8 | 8 | 8.0 |
| Maintainability and code quality | 5% | 8 | **9** | 4.5 |
| Build, dependencies and security | 5% | 7 | 7 | 3.5 |
| Production isolation | 5% | 9 | 9 | 4.5 |
| **Total** | 100% | **84.5** | | **88.0** |

Notes on the scores:
- **Maintainability 9 is provisional.** It depends on the baseline passing on Linux, which hasn't been checked.
- **Build/security stays at 7.** Neither hotfix is live yet: both are pushed but not merged into `main`. *(Update 2026-12-18: merged and deployed, see section 23.)*
- **Still below 90.** The remaining gaps are unchanged from section 20: mobile lab LCP, the two hotfixes not being live, rate limiting, and no screen-reader or real-device checks.

### Recommendation

**Ready for another Codex re-review. Not ready for Phase 03.**

Next steps, all needing Robert's approval:
1. Codex re-reviews the pushed `hotfix/webgl-fallback` and `redesign/portfolio-2`.
2. Merge both hotfixes into `main` so Vercel deploys them. This closes the live P1 crash and the Next.js security item.
3. Decide on the mobile LCP gap (section 20).

---

## 22. Second re-review addendum (after Codex's 86.0)

**Codex verdict:** 86.0. Both hotfixes were **approved for merge** (`hotfix/webgl-fallback`, `hotfix/next-16.5.2`). Phase 02 needed one more pass. Phase 03 is still not approved.

### Findings and status

| Finding | Priority | Reproduced | Fix | Guard | Status |
|---|---|---|---|---|---|
| Fragment target still hidden on first load (768px, reduced motion) | P2 | Yes. The field landed at 96px under a 140px header in Chromium and Firefox; Tab + Shift+Tab hid the problem | `StickyHeaderOffset` re-checks the fragment target after each header measurement, and on scroll for 1.5 s after load, until the visitor scrolls, clicks or types. It scrolls by the measured amount, because Firefox's `scrollIntoView` still used the old padding right after the change and Firefox also restores its own fragment position after load | Sticky matrix now includes 768×550 and asserts the landing **before any key press** (5 viewports × 2 motion settings × 3 browsers). Proven red on the old build. Passed 5/5 repeats | **Fixed and verified** |
| Metal hover test timing-dependent | P2 | Not on Windows; Codex saw it once on Linux WebKit | The test catches the slide on `transitionrun`, pauses it, and seeks fixed points (0 / 60 / 180 / 300 / 350 / 450 / 650 ms) with the Web Animations API; the real-hover check stays | Passed 5/5 repeats in all browsers | **Fixed** |
| Baseline read before controls rendered (Linux WebKit) | P3 | Not on Windows | Waits for `#contact form` to be visible before reading styles; tolerances unchanged | — | **Fixed. Linux not verified** |
| Punycode not fully validated | P3 | Yes. `a@site.xn--x-`, `xn-----` and `xn--a` were accepted; `XN--P1AI` was rejected | Any `xn--` label (any case) must pass the WHATWG URL host parser (UTS #46) | 8 new unit cases | **Fixed on Node 24.14 only.** *(Update: the parser's result depended on the Node version; corrected in section 24.)* |
| WebGL compile, link and context-loss paths untested | P3 | — | Three real-failure tests on the live homepage: forced `#error` in the shader source, `LINK_STATUS` false, and `WEBGL_lose_context` while rendering | Ran (not skipped) in all three browsers | **Fixed and verified** |
| Section 21's description of the first Linux run | Doc | Yes | Corrected | — | **Fixed** |

Codex's non-blocking notes (the fallback gradient still animates; the shader's behaviour on resize; buffering a body with no Content-Length) are registered in section 19 with when to revisit them.

### Verification

- **Full matrix:** **367 passed, 0 failed, 8 skipped** (the same intentional skips as before), plus 3 flag-off checks. Chromium, Firefox and WebKit on Windows.
- **Checks:** tsc passes, lint passes, and all 46 contrast checks pass.
- **Repeat runs:** sticky and hover tests repeated 5 times in all browsers: 195 / 195 passed.
- **Linux (run by Codex on `20601c6`):** 359 passed, 5 failed, 11 skipped.
  - Three of the skips were Firefox WebGL tests without WebGL2 in headless mode. Codex reran them on a virtual display and all three passed: effectively 362 passed, 5 failed, 8 intentional skips.
  - All 5 failures were the punycode cases on Node 24.22.3 (section 24). The baseline, hover and sticky-header tests passed.

### Rescoring

| Category | Weight | Codex (2nd) | **After this pass** | Weighted |
|---|---|---|---|---|
| Design-system architecture | 20% | 9 | 9 | 18.0 |
| Theme implementation | 15% | 9 | 9 | 13.5 |
| Motion architecture | 15% | 9 | 9 | 13.5 |
| Accessibility | 15% | 8 | **9** | 13.5 |
| Responsive design and typography | 10% | 9 | 9 | 9.0 |
| Performance | 10% | 8 | 8 | 8.0 |
| Maintainability and code quality | 5% | 8 | **9** | 4.5 |
| Build, dependencies and security | 5% | 7 | 7 | 3.5 |
| Production isolation | 5% | 9 | 9 | 4.5 |
| **Total** | 100% | **86.0** | | **88.0** |

Notes on the scores:
- **Accessibility 9:** the initial-landing defect is fixed and guarded before any key press.
- **Maintainability 9 is provisional** until a Linux run passes.
- **Build/security stays at 7** until the approved hotfixes are merged into `main` and deployed. *(Update 2026-12-18: merged and deployed, see section 23.)*

### Recommendation

**Phase 02 is ready for a final Codex check. Not ready for Phase 03.**

Next steps, all needing Robert's approval:
1. **Merge the two approved hotfixes into `main`, one at a time.** Codex recommends `hotfix/webgl-fallback` first; check the combined production build afterwards, then let Vercel deploy. This closes the live crash and the Next.js security item, and should lift Build/security. *(Update 2026-12-18: merged and deployed, see section 23.)*
2. **Decide on mobile LCP** (section 20).

---

## 23. Current status (2026-12-18, after the hotfix merges)

### Production

Both hotfixes Codex approved are live on robert-bicknell.com.

| Step | Result |
|---|---|
| PR 1: `hotfix/webgl-fallback` → `main` | Merged first (`6d0e766`) |
| PR 2: `hotfix/next-16.5.2` → `main` | Merged after its Vercel preview build passed (`a215322`). This was the first Vercel build of the new lockfile |
| Pre-merge check | `main` + WebGL fix, then `main` + both, each built and smoke-tested locally. `main` on GitHub has the same file tree as the verified build (`238c8ce`) |
| Vercel production deploy of `a215322` | Succeeded |

Live-site smoke test after the deploy:

| Check | Result |
|---|---|
| WebGL off, Chromium and Firefox | Full page, static gradient, no page errors (previously the "This page couldn't load" crash) |
| WebGL on | Shader runs |
| OG image, image optimisation | 200 image/png |
| Contact API, empty payload | 400 (no valid payload sent) |
| `/design-system` | 404 |

### Redesign branch

- `main` was merged into `redesign/portfolio-2` (`708ab3a`). It brought in the two PR merge commits only: the file tree is unchanged, because both hotfixes were already in this branch.
- Backup: `redesign/portfolio-2-backup` was moved to `20601c6` first.

### Security after the merge

| Audit | Result |
|---|---|
| Live site (`main`), production dependencies | 59 findings; `next` no longer listed. 4 critical: cross-spawn, next-auth, tar, vite. These need a separate exposure check (whether each is used at runtime). Registered in section 19 |
| Redesign branch, production dependencies | 2 findings, 0 critical (unchanged) |

### Rescoring

Only Build/security changes. The Next.js patch, deducted in sections 18, 21 and 22 for not being live, is now deployed; so is the WebGL fix. The remaining deductions are: no rate limiting, the 4 critical findings on `main` not yet assessed, and `main`'s broken lint script.

| Category | Weight | Section 22 | **Now** | Weighted |
|---|---|---|---|---|
| Design-system architecture | 20% | 9 | 9 | 18.0 |
| Theme implementation | 15% | 9 | 9 | 13.5 |
| Motion architecture | 15% | 9 | 9 | 13.5 |
| Accessibility | 15% | 9 | 9 | 13.5 |
| Responsive design and typography | 10% | 9 | 9 | 9.0 |
| Performance | 10% | 8 | 8 | 8.0 |
| Maintainability and code quality | 5% | 9 | 9 | 4.5 |
| Build, dependencies and security | 5% | 7 | **8** | 4.0 |
| Production isolation | 5% | 9 | 9 | 4.5 |
| **Total** | 100% | 88.0 | | **88.5** |

Maintainability 9 is still provisional until a Linux run passes.

### Phase 03 readiness

| Criterion | Status |
|---|---|
| No unresolved P0 / P1 | **Met.** F05 and the WebGL crash are live |
| No known unresolved critical production security exposure | **Partly met.** The Next.js exposure is closed. The 4 critical findings on `main` are unassessed (the redesign branch has none) |
| Automated regression tests | Met on Windows (379 / 0 failed, section 24). Linux: Codex's 5 failures are fixed; rerun pending |
| Weighted score ≥ 90 | **Not met: 88.5.** The largest remaining gap is Performance (mobile lab LCP 3.21 s against 2.5 s). *(Update: improved but not closed in the simulation, see section 25.)* |
| Codex final check | Pending |
| Robert's Phase 03 approval | Pending |

### Decisions for Robert

1. **Mobile LCP:** ~~fix it before Phase 03, or accept it as a documented exception until Phase 06.~~ Fix approved and done, section 25.
2. **The 4 critical findings on `main`:** a short exposure check now, or with the pre-Phase 06 dependency work.
3. **Contact rate limiting:** a honeypot and time check in the Phase 03 form, or a Vercel Firewall rule at release.

---

## 24. Third re-review addendum (after Codex's 87.5)

**Codex verdict:** 87.5, reviewing `20601c6` (before the hotfix merges in section 23). All section 22 fixes were confirmed except punycode. Two corrections were requested.

### Findings and status

| Finding | Priority | Reproduced | Fix | Guard | Status |
|---|---|---|---|---|---|
| Punycode result depends on the Node version | P2 | Yes. The unit suite gave 57/57 on Node 24.14.0 and 52/57 on 24.22.3 | `contact.ts` uses `tr46` 6.0.0 (UTS #46, strict options) instead of the built-in URL parser | The existing unit cases, run on both Node versions. `tests/README.md` says to do this after changing the file | **Fixed and verified** |
| Malformed URL fragment (`#100%`, `#%E0%A4%A`) crashes the preview | P2 | Yes, in all three browsers | `StickyHeaderOffset` treats a fragment it can't decode as having no target | 4 fragment cases × 3 browsers: encoded id, unknown id, lone `%`, truncated UTF-8. The malformed cases failed on the old build | **Fixed and verified** |
| Section 22: Linux results and obsolete push step | Doc | Yes | Results added, step removed | — | **Fixed** |

The fragment crash came from this branch's own section 22 fix. It never reached production: `StickyHeaderOffset` is used only by the design-system preview.

### New dependency

| Package | Licence | Why |
|---|---|---|
| `tr46` ^6.0.0 | MIT (jsdom project), one dependency (`punycode`) | Same IDNA result on every Node version. Imported only by the contact API route, so it isn't sent to the browser |
| `@types/tr46` ^5.0.1 (dev) | MIT | Types. The functions and options used are unchanged in version 6 |

Production audit: still 2 findings, 0 critical.

### Verification (Windows)

| Check | Result |
|---|---|
| Full matrix, Node 24.14.0 | **379 passed, 0 failed, 8 skipped**, plus 3 flag-off checks |
| Unit and API tests, server and runner on Node 24.22.3 | 66 / 66 passed |
| TypeScript, lint, contrast | Pass, 46 / 46 |
| Linux | Not rerun here |

### Score

| | Codex (3rd) | After this pass |
|---|---|---|
| Maintainability (5%) | 8 | 9: both reasons for the deduction are fixed and tested |
| Build and security (5%) | 7 | 8: both hotfixes are live (section 23), which Codex's review predates |
| Other seven categories | | Unchanged, same as Codex |
| **Total** | **87.5** | **88.5** (proposed; Codex expected 88.0 before counting the deployment) |

Still open: the three decisions in section 23. Phase 03 is not approved.

---

## 25. Mobile LCP (2026-12-18, approved by Robert)

**Result:** on a slow phone connection the preview's headline appears about a third sooner. Lighthouse's *simulated* figure did not move, and still misses 2.5 s.

**Change:** `experimental.inlineCss` in `next.config.js`. The CSS now arrives inside the page instead of in a second, render-blocking request.

### Results

| Measurement (mobile, slow 4G, 4× CPU) | Page | Before | After |
|---|---|---|---|
| Network model: TCP slow start, HTTP/2, Brotli (median of 9) | `/design-system` | 1.61 s | **1.06 s** |
| | `/` | 2.32 s | 2.34 s (first paint 1.37 → 1.16 s) |
| Lighthouse, applied throttling (median of 5) | `/design-system` | 2.25 s | **1.44 s** |
| | `/` | 2.54 s | **1.86 s** |
| Lighthouse, simulated (median of 5) | `/design-system` | 3.22 s | 3.22 s |
| | `/` | 3.45 s | 3.60 s |

The network model is the strictest of the three for this change: Chrome's applied throttling doesn't model connection ramp-up, so it can favour a larger page.

### Why the simulation stays above 2.5 s

| Blocked in a test run | Simulated LCP |
|---|---|
| Nothing | 3.21 s |
| All fonts | 3.05 s |
| All JavaScript | 2.25 s |

- The simulation counts JavaScript that loads before the first paint on a fast machine, although the headline is server-rendered and doesn't wait for it.
- Reaching 2.5 s there would mean removing nearly all JavaScript, including React and Next.js.
- **Correction:** section 13 named fonts as the next lever. Dropping the `opsz` axis and the mono preload gained under 0.1 s with applied throttling, so the approved typography is unchanged.

### Trade-offs

| Item | Detail |
|---|---|
| Page weight | HTML with Brotli: `/design-system` 8.8 → 22.5 KB, `/` 11.8 → 29.1 KB. A first visit no longer downloads the stylesheet separately; repeat visits download the CSS again |
| Scope | The setting covers the whole app, so it also reaches the live homepage when this branch merges |
| Stability | Experimental in Next.js 16.5.2. One line to undo |

### Verification

- **Full matrix:** 385 passed, 0 failed, 8 skipped, plus 3 flag-off checks. This includes the homepage style baseline.
- **Guard:** both pages must carry their styles in the page, with no stylesheet link. Failed before the change.
- **Blocking time,** 15 alternating pairs: `/design-system` 31 → 32 ms, `/` 147 → 139 ms. No real change.
- **CLS:** 0 on both pages.
- `scripts/lighthouse-median.mjs` now reports simulated and applied mobile figures side by side.

### Limits

- Lab data from one Windows machine. No real phone and no field data.
- Another program was using the CPU during the Lighthouse runs, so their Perf and TBT values are not used here. LCP was stable across runs.
- The preview hero is a specimen. The Phase 03 hero needs its own measurement.

### Score

Performance is left at **8** and the proposed total at **88.5**. Whether the applied results justify 9 (89.5) is for the independent review.
