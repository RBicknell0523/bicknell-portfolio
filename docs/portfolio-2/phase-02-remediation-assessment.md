# Portfolio 2.0, Phase 02: Remediation assessment

**Responds to:** Codex review of commit `e5e409c` (score 67.5/100, "Changes required").
**Assessed by:** Claude, 2026-12-17.
**Scope:** assessment and plan only. No application code changed, nothing installed, nothing committed or pushed.
**Status:** waiting for Robert's approval of the remediation plan (section 11).

---

## 1. Executive summary

- **Codex's findings hold up.** All eight reproduce. Two need a narrower description (F03, F06), and none are wrong.
- **Codex's score holds up too.** Measured independently, I also get **67.5/100**. The checks Codex couldn't run do pass (build, lint, TypeScript, browser tests), and that earns points back. But the same testing found further defects in the motion and accessibility work, which costs about the same.
- **Not ready for Phase 03.** Three P1 defects in the foundation must be fixed first:
  - Content can stay invisible after a failed load (F01).
  - The user's pause choice doesn't stick, and reduced motion is ignored when storage is blocked (F02 and related).
  - The light-theme copper button fails text contrast on hover (F03).
- **A separate, more urgent problem, not caused by Phase 02:** `next@16.2.6` has five critical advisories. Two cover features this site uses: the image optimizer and the Open Graph image generator. `main` uses the same version. This should be patched on `main` first, independently of the redesign.
- **The fixes are small and contained.** One preferences module rewrite, one button gradient, one label change, one focus-style fix, and one route gate. No new runtime dependencies.

---

## 2. Repository and environment

| Item | Value |
|---|---|
| Repository | `RBicknell0523/bicknell-portfolio` |
| Branch | `redesign/portfolio-2` (local matches `origin`) |
| Commit assessed | `e5e409c`, the same commit Codex reviewed |
| Relation to `main` | `main` (`bc9d14e`) is an ancestor. The branch is current with `main` |
| Working tree | Clean before this document |
| Node / npm | 24.14.0 / 11.9.0 |
| Key versions | Next 16.2.6, React 19.2.1, TypeScript 5.8.2, Tailwind 4.0.16, ESLint 9.39.4 |
| Browser engine available | Chromium (Playwright CLI 0.1.23) |
| Not available | Firefox and WebKit: not installed. Installing them is a download, which needs approval |
| Test runner in repo | None (no Vitest, Jest or `@playwright/test`) |
| Production host | **Not verified.** The sitemap default `robertbicknell.dev` does not resolve. The live host and its image-optimizer setup are unknown to me |

Evidence scripts and raw output are in the session scratchpad: `f01.js`, `f01b.js`, `f02.js`, `f03.js`, `matrix.js`, `extra.js` and their `*-out.txt`. They will be turned into committed tests during remediation (section 12).

---

## 3. Findings reconciliation

| Finding | Codex severity | Claude severity | Reproduced | Assessment | Recommended action |
|---|---|---|---|---|---|
| F01 Storage failure hides content | P1 | **P1** | Yes, exactly as described | Accepted, plus a wider effect: blocked local storage also disables reduced motion | Rewrite the head script so each step fails on its own; register the failsafe first |
| F02 Pause overridden by OS change | P1 | **P1** | Yes, exactly as described | Accepted, plus two related defects | One preference model: OS reduce, then user choice, then default; single listener |
| F03 Light copper button contrast | P1 | **P1** | Yes, 4.10:1 | Partially accepted. At rest it is 5.35:1 (passes); the failure is the hover state. The button doesn't run the sheen loop; the "moving" band is the 700ms hover slide. CSS comment is wrong | Separate button gradient that keeps every stop ≥ 4.5:1 with its label; correct the docs |
| F04 Pause button semantics | P2 | **P2** | Yes: announced as `"Play motion" [pressed]` | Accepted | Stable name "Pause motion" with `aria-pressed`; only the icon changes |
| F05 Dependency vulnerabilities | P2 | **P1 for `main`**, P2 for the rest | Yes, counts identical (75 / 62) | Accepted. Two critical Next advisories cover features the site uses | Patch Next on `main` now; remove unused packages; harden contact route; Nodemailer major later |
| F06 Homepage without JS, axe issues | P2 | **P2** (pre-existing) | Yes: 3,559 → 274 characters; same axe rules | Accepted. I also found 8px slider dots (target size) | Phase 03 requirements (section 10, R9); old homepage is replaced, not patched |
| F07 Repeated media-query listeners | P3 | **P3** | Yes: one listener per consumer, each notifying all | Accepted. Real but cheap at today's scale | Fold into the F02 rewrite: one module-level listener per query |
| F08 Preview route has no access control | P2 | **P2** | Yes: route is ungated and would ship on merge | Accepted | Build-time gate, on only for local and preview builds; Vercel protection on previews |

---

## 4. Finding-by-finding assessment and evidence

### F01. Storage failure can leave content invisible (P1, accepted)

**Cause.** The head script in `src/lib/theme-script.ts` runs everything in one `try` block:
1. It reads `localStorage`, sets the theme, and adds `motion-ok` (which arms the hidden "before" states).
2. Then it reads `sessionStorage`, then registers the 3-second failsafe.

If any step throws, every step after it is skipped.

**Reproduction** (Chromium, production build, storage blocked by making the getter throw `SecurityError`; hydration blocked by aborting only the JS chunks):

| Scenario | `motion-ok` | Hero visible at 3.6s | Theme (OS = light) | Verdict |
|---|---|---|---|---|
| A. Session storage blocked, JS fails | on, never removed | **No (opacity 0)** | light | **Content hidden: Codex's case, confirmed** |
| J. Session storage blocked, JS loads | on | Yes | light | OK (React adds `entered`) |
| B. Local storage blocked, JS loads | off | Yes | **dark** | **Wrong theme**, ignores OS |
| C. Local storage blocked, reduced motion | off | Yes | dark | **Keyword keeps rotating under reduced motion** (new) |
| D. Both blocked, JS fails | off | Yes | dark | Visible only because the script died first |
| E. Both blocked, JS loads | off | Yes | dark | Wrong theme |
| F. Storage OK, JS fails | removed by failsafe | Yes | light | OK, failsafe works |
| G. Storage OK, JS delayed 5s | removed at 3s | Yes; animates in later | light | OK |
| H. JavaScript disabled | off | Yes | dark | Content safe; theme ignores OS (minor, A5) |

**Why P1.** Two outcomes are unacceptable for a foundation every page will use:
- Scenario A leaves the hero invisible for good.
- Scenario C ignores reduced motion.

The trigger is rare: storage has to be blocked, and in A the scripts also have to fail. But the failsafe exists precisely for rare failures, and here it doesn't run.

**Fix (R2):**
1. Register the failsafe first.
2. Wrap every storage read in its own guard that returns `null` on error.
3. Compute theme and motion from `matchMedia` even when storage is unavailable.
4. Add `motion-ok` last, only after everything else succeeded.
5. Optional no-JS improvement (A5): a `prefers-color-scheme` CSS fallback for `html:not([data-theme-pref])`.

### F02. Global motion pause can be overridden (P1, accepted with additions)

**Reproduction** (`f02.js`):

| Step | Page paused | Stored choice | Button | Sheen |
|---|---|---|---|---|
| 1. Load | no | none | Pause motion | running |
| 2. User pauses | yes | `1` | Play motion, pressed | stopped |
| 3. OS reduced motion on | yes | `1` | pressed | stopped |
| 4. **OS reduced motion off** | **no** | `1` | not pressed | **running; keyword rotated 0 → 1** |
| 5. Reload | yes | `1` | pressed | stopped |
| 6. Reload with OS reduce on | yes | `1` | pressed | stopped |
| 7. User presses Play under OS reduce | no | `0` | Pause motion | **still stopped** (UI says playing; CSS still off) |
| 8. Reload, OS reduce still on | **yes** | `0` | pressed | stopped (**choice ignored**) |

**Confirmed defects:**
1. Step 4: an OS change overwrites the user's explicit pause.
2. Step 7: the UI and the actual motion disagree.
3. Step 8: the stored choice is ignored on reload.

**Cause.** There is one DOM class doing two jobs: it records the user's choice and it also reflects the OS setting. Whichever changed last wins.

**Recommended model (R2).** Keep the two inputs separate and combine them with a single rule:

```
paused = osReducedMotion || userChoice === 'paused'
```

- **OS reduced motion always wins.** Under reduce, the control shows the pressed state and is disabled, with the visible note "Reduced by your system setting". This respects WCAG 2.3.3 and avoids the step 7 contradiction.
- **The user's choice is remembered on its own.** OS changes never rewrite it. It is stored in `sessionStorage`, with an in-memory fallback when storage is blocked.
- **Consumers keep the same API.** The hook and the `motion-paused` class work as today, so future WebGL canvases read the same state and stop on the same signal (WCAG 2.2.2).

**Alternative considered:** letting "Play" override the OS setting. Rejected. CSS `@media (prefers-reduced-motion)` rules would still stop transitions, giving the half-playing state from step 7, and it works against the user's system-level choice.

### F03. Light-theme copper button contrast (P1, partially accepted)

**Measured** by screenshotting the button with its label hidden, then computing the worst contrast between the label colour and every pixel behind it, at each hover frame:

| Theme | Rest (bg-position 70%) | Mid-hover 60% | Mid-hover 50% | Hover end 10% | Worst fill |
|---|---|---|---|---|---|
| Light (white 14px/600 label) | **5.35** ✓ | 5.11 ✓ | **4.10 ✗** | **4.10 ✗** | `#B06D45` |
| Dark (`#060608` label) | 4.81 ✓ | 4.81 ✓ | 4.78 ✓ | 7.48 ✓ | `#AF6A41` |

**Every stop, recomputed:**

| Stop | Light value | vs white label | Dark value | vs `#060608` label |
|---|---|---|---|---|
| cu-1 | `#4A2410` | 13.54 | `#B06A42` | 4.81 |
| cu-2 | `#9C5A35` | 5.35 | `#E2A576` | 9.52 |
| cu-3 | `#B06D45` | **4.10** | `#FBE4CD` | 16.47 |
| cu-4 | `#6B3519` | 9.77 | `#C98B5E` | 7.07 |

**Corrections to Codex:**
- The default state passes at 5.35:1.
- The button has no looping animation; the moving band is the hover transition.
- Focus and active states keep the rest position, so they pass.

**Correction to my own documentation.** The comment "Button stops at least 5.35 with white" in `design-system.css` is false: cu-3 is a stop, and it measures 4.10. Phase 02 notes only checked the rest state.

**Display text using the same ramp:**
- On paper, the lowest stop is 3.67:1. That passes the 3:1 rule for large text, so metal display text stays valid in both themes.
- The ramp must not be used for metal text below 24px (or 18.66px bold). This rule will be written into the token docs.

**Fix (R3).** Add a `--metal-button` token per theme, used only by `btn-metal`:
- **Light:** brightest stop capped at `#9C5A35`, giving at least 5.35:1. The bright "horizon" comes from the cu-1 / cu-2 contrast, so it keeps the metal look.
- **Dark:** unchanged. Its lowest is 4.78:1.
- `--metal` stays for display type.

Every gradient stop gets a contrast check against its label colour, wired into lint (R8).

### F04. Pause control semantics (P2, accepted)

Accessibility tree (Chromium): `button "Play motion" [pressed]`, then `button "Pause motion"`. A changing name combined with a pressed state contradicts itself. The ARIA Authoring Practices advise that a toggle button's name stays fixed while its state changes.

**Fix (R4):**
- Name stays "Pause motion".
- Pressed state carries the information.
- The icon switches between pause and play; the visible text stays "Pause motion".
- Under OS reduce it is disabled, per F02.

Keyboard behaviour already works: Tab reaches it, Enter and Space toggle it, and a visible 2px outline was measured. Screen-reader output is inferred from the accessibility tree; NVDA and VoiceOver were not run.

### F05. Dependencies (P1 for `main`, P2 otherwise)

**Audit, run fresh.** The counts match Codex exactly:

| Severity | Full | Production |
|---|---|---|
| Critical | 6 | 5 |
| High | 33 | 27 |
| Moderate | 32 | 26 |
| Low | 4 | 4 |
| **Total** | **75** | **62** |

**Exposure, per critical or relevant package:**

| Package | Direct? | Used by the app? | Real exposure | Action |
|---|---|---|---|---|
| `next` 16.2.6 | Yes | Yes | Critical RCEs in the Image Optimization API (SVG, AVIF) and in `next/og` `ImageResponse` (≥16.2.0 <16.3.6), plus a Windows-host RCE, SSRF and DoS advisories. The site uses `next/image` (header, footer, about, projects) and `ImageResponse` (OG image). Exposure depends on the host; self-hosting is fully exposed. **Not verified which host is live** | **Patch to 16.5.3** (latest, inside the existing `^16.2.6` range). On `main` first |
| `nodemailer` 7.0.13 | Yes | Yes, `/api/contact` | `replyTo: email` passes visitor input into the address parser, which has quadratic-time DoS advisories (high). No length limits or rate limiting in the route. Header and raw-message advisories don't apply (features unused). HTML body is escaped | Validate and length-limit inputs now (R10). Major upgrade to 10.x once `next-auth` (which pins it) is removed |
| `next-auth`, `@next-auth/prisma-adapter` | Yes | **No** (0 imports) | None at runtime, but a critical advisory and they pin `nodemailer` 7 | Remove |
| `prisma`, `bcrypt` (→ `tar`), `sanity`/`next-sanity` (→ `vite`, `cross-spawn`, `tar`), `openai`, `axios`, `zod`, `@hookform/resolvers`, `fslightbox-react`, `@portabletext/react` | Yes | **No** (0 imports in `src`; only `prisma.config.ts` references Prisma) | Install-time and tooling only. Most of the remaining critical and high findings come through these | Remove in one commit; check each with a build |
| `cross-spawn` via `eslint` | No | Dev only | Windows batch-file injection; dev tooling only | Clears with later ESLint updates; low |
| `postcss`, `sharp` | Direct / via Next | Build time; sharp only if self-hosting images | Low | Updated by the Next patch |

**Why P1 for `main`.** The live site uses both vulnerable features. Phase 02 didn't introduce this; `main` has the same version. But a design-system foundation shouldn't stack further work on a framework version with known critical RCEs.

**Regression tests for the Next patch:**
- build, lint, TypeScript
- homepage renders, images load through `next/image`
- `/opengraph-image` renders a PNG
- `/api/contact` returns 400 on empty input; send path tested with SMTP mocked or skipped (no real email)
- `/design-system` checks re-run

`npm audit fix --force` and broad upgrades are not proposed.

### F06. Existing homepage (P2, pre-existing, accepted)

| Check | Result |
|---|---|
| Visible text, JS on → off (1440px) | 3,559 → 274 characters (same as Codex) |
| axe `color-contrast` | 3–4 nodes: `#9B6B4F` on `#1C1008` = 4.09, `text-foreground/40` = 3.17 |
| axe `heading-order` | 1 (a 15px heading skips a level) |
| axe `landmark-unique` | 1 (duplicate `nav` without distinct labels) |
| axe `target-size` (**new**) | 4 slider dots at 8×8px (24×24 required) |
| axe `region` (390px only) | 1 |

The live homepage will be replaced in Phase 03, so I don't recommend patching it. Instead these become Phase 03 acceptance requirements (R9).

**The new system already meets the no-JS requirement.** `/design-system` keeps 3,909 of 4,132 characters with JS off; the difference is the rotating keyword alternates.

### F07. Repeated media-query subscriptions (P3, accepted)

- Each hook consumer adds its own `matchMedia` listener, and each listener notifies every consumer.
- The preview page has about 16 token swatches using `useThemePref`. One OS theme change therefore runs about 16 × 16 notifications.
- `useSyncExternalStore` drops unchanged snapshots, so the real cost is trivial today. But the motion store will gain WebGL consumers.

**Fix (folded into R2):** one listener per media query at module level, attached on first subscribe and removed on last. No new abstraction layer.

### F08. Preview route exposure (P2, accepted)

- `noindex` doesn't restrict access.
- On merge to `main`, `/design-system` would be public on the live site.
- If the host builds previews from branches, the route is already public on preview URLs.

**Fix (R7):**
1. **Build-time gate.** The `(preview)` layout calls `notFound()` unless `ENABLE_DESIGN_PREVIEW=1`. The variable is set in local `.env.local` and the host's Preview environment only, never in Production. The page stays statically generated, and a production build ships a 404.
2. **Host protection.** Turn on the host's deployment protection for preview URLs (for example, Vercel Authentication). The user does this in the hosting dashboard.
3. **Phase 06 decision** stays registered: keep the gate or delete the route before release.

---

## 5. Codex inaccuracies and clarifications

| Topic | Codex said | Evidence shows |
|---|---|---|
| F03 animation | Animated gradient moves a low-contrast region through the label | The button has no animation loop. The 4.10 region appears on hover (700ms slide, then held). Rest, focus and active pass |
| F03 documentation | Claims 5.35:1 minimum | 5.35 is right for the rest state and wrong as written ("Button stops"). Accepted |
| Score deductions for verification | Provisional | Build, lint, `tsc --noEmit` all pass; browser matrix run (section 7). Deductions for "could not verify" are removed; new defects found are added |
| F06 contrast count | Two findings | Two distinct colour pairs over 3–4 nodes. Consistent |

Nothing else was materially wrong.

---

## 6. Additional findings

| ID | Severity | Finding | Evidence | Fix |
|---|---|---|---|---|
| A1 | P1 (part of F01) | Blocked local storage disables reduced motion: keyword rotates under `prefers-reduced-motion: reduce` | Scenario C | R2 |
| A2 | P1 (part of F02) | "Play" under OS reduce shows playing while CSS motion stays off, and the choice is ignored on reload | F02 steps 7–8 | R2 |
| A3 | P2 | In Windows high-contrast (forced colours), shadcn Button and Input lose their focus indicator: `outline-none` plus a box-shadow ring, which forced colours removes. Fails WCAG 2.4.7 for those users. Affects the live site too (shared `button.tsx`, `input.tsx`) | `forcedColors: 'active'`: outline `none`, box-shadow `none` on Primary, Secondary and Copper buttons | Replace `focus-visible:outline-none` with Tailwind v4 `outline-hidden` (transparent outline that forced colours makes visible) in every `ui/` control |
| A4 | P3 | At 200% zoom on a 1280×720 screen, the sticky preview bar is 118 of 360px tall, and the page sets no `scroll-padding-top`, so focused fields can sit under it (WCAG 2.4.11) | `zoom200` check | Preview: un-stick the bar below `sm`. Phase 03 header: must set `scroll-padding-top` and shrink on zoom (R9) |
| A5 | P3 | With no JS or blocked storage, the page always renders dark, ignoring a light OS | Scenarios B, E, H | CSS fallback in R2 |
| A6 | P3 | Masked headings duplicate their text for copy and paste and reader mode ("ColourColour"). Screen readers are unaffected (lines are `aria-hidden`) | `innerText` of h2s | Mark mask lines `user-select: none`; low priority |
| A7 | P3 (hygiene, pre-existing) | `.claude/settings.local.json` is tracked in git, against your global rule. A pattern scan found 0 secret-like keys (values not read) | `git check-ignore` | Untrack and add to `.gitignore`, in its own commit |

---

## 7. Build, lint and TypeScript

| Command | Result |
|---|---|
| `npm run lint` | Exit 0, no problems |
| `npx tsc --noEmit` | Exit 0 |
| `npx next build` | Exit 0. 8 routes; `/design-system` static. Two pre-existing warnings (edge runtime on OG image, `metadataBase` unset) |
| `npm audit` / `--omit=dev` | 75 / 62 (section 4, F05) |
| Automated tests | None exist in the repo |

---

## 8. Browser and accessibility results (Chromium only)

| Area | Result |
|---|---|
| Horizontal overflow, 320 / 390 / 768 / 1024 / 1440 / 1920, both routes | None at any width |
| Reflow at 200% and 400% zoom | No overflow. Sticky bar issue A4 |
| Console errors and hydration warnings, every run | 0 errors, 0 warnings |
| axe on `/design-system`, light and dark, 390 and 1440 | **0 violations** (WCAG 2.0 A to 2.2 AA plus best practice) |
| axe on `/` | See F06 |
| Initial theme render before any React code (OS light, JS chunks blocked) | Light, paper background: no flash |
| Theme persistence across reload | Pass |
| Rapid switching, 7 clicks from System | Lands on Light as expected; label and browser colour in step |
| OS theme change while on System | Follows; explicit Dark ignores OS change (correct) |
| Blocked storage, session storage, hydration failure and delay, no JS | See F01 table |
| Reduced motion (storage available) | No hidden states, motion paused, keyword still |
| Pause and resume | Works; defects F02 and F04 |
| Keyword transitions | Rotates about every 2.8s, stops when paused; no peeking |
| Keyboard navigation | Logical order; every control shows a 2px ring or outline |
| Forced colours | Focus lost on shadcn controls (A3) |
| Font loading (fonts delayed 2.5s) | CLS 0.025 at 390px and 0.007 at 1440px, well under the 0.1 "good" threshold. Not tested on a real slow network |
| CLS normal load | `/design-system` 0; `/` up to 0.012 |
| Firefox, WebKit, real devices, NVDA, VoiceOver, Lighthouse | **Not run** (browsers not installed; no screen readers here) |

---

## 9. Dependency and security summary

**Fix now** (before or alongside the redesign):
1. Next 16.2.6 → 16.5.3 on `main`, then merged into `redesign/portfolio-2`.

**Fix in Phase 02 remediation:**
1. Contact route input validation (R10).
2. Unused package removal.

**Defer** (with triggers):
1. Nodemailer 7 → 10 major: once `next-auth` is removed. Target before Phase 06.
2. Remaining dev-tool advisories (`cross-spawn` via ESLint): Phase 06 security pass.

**Unknown, needs Robert:** which host serves the live site. This decides how exposed the image-optimizer advisories are today.

---

## 10. Proposed remediation

| ID | Fixes | Change | Files |
|---|---|---|---|
| R1 | F05 (critical) | Patch `next` to 16.5.3 on a hotfix branch off `main` (`eslint-config-next` to match). Regression tests in F05 | `package.json`, `package-lock.json` |
| R2 | F01, F02, F07, A1, A2, A5 | Rewrite the preferences layer: guarded storage helpers with an in-memory fallback; head script with failsafe first and `motion-ok` last; motion model `paused = osReduce \|\| userPaused`; one listener per media query; no-JS colour-scheme fallback. Public hook names unchanged | `lib/theme-script.ts`, `lib/theme.ts`, `lib/motion.ts`, `styles/design-system.css`, `styles/motion.css` |
| R3 | F03 | `--metal-button` per theme; `btn-metal` uses it; fix the false comment and the Phase 02 notes; document "metal text only at 24px+ (18.66px bold)" | `styles/design-system.css`, `docs/portfolio-2/phase-02.md` |
| R4 | F04 | Stable "Pause motion" name with `aria-pressed`; icon swaps; disabled with note under OS reduce | `ui/pause-motion-button.tsx` |
| R5 | A3 | `outline-none` → `outline-hidden` in every `ui/` control that uses the ring pattern (sweep all of `src/components/ui`) | `ui/button.tsx`, `ui/input.tsx`, `ui/textarea.tsx`, others found by the sweep |
| R6 | A4, A6 | Preview bar not sticky below `sm`; `user-select: none` on mask lines | preview `page.tsx`, `motion/MaskLines.tsx` |
| R7 | F08 | `ENABLE_DESIGN_PREVIEW` build-time gate in the `(preview)` layout; add to `.env.example` (name only); Robert enables preview protection on the host | `app/(preview)/layout.tsx`, `.env.example` |
| R8 | Guard for F03 | Dependency-free Node script that parses every `--cu-*` / `--metal-button` stop and text token per theme and fails below its threshold; added to `npm run lint` | `scripts/check-contrast.mjs`, `package.json` |
| R9 | F06, A4 | Phase 03 acceptance criteria, added to the Phase 03 brief: full content in server HTML with JS off; axe 0 violations both themes at 390 and 1440; heading levels in order; unique landmark labels; targets ≥ 24px; header sets `scroll-padding-top`; no-JS theme follows OS | `docs/portfolio-2/phase-03-requirements.md` |
| R10 | F05 (Nodemailer) | Contact route: type and length limits (name ≤ 100, email ≤ 254 and format check, message ≤ 5,000), reject newlines in name and email, simple in-memory rate limit per IP | `app/api/contact/route.ts` |
| R11 | F05 | Remove unused packages (list in F05), one commit, verified by build | `package.json`, `package-lock.json`, `prisma.config.ts` |
| R12 | A7 | Untrack `.claude/settings.local.json` and ignore it | `.gitignore` |

**Needs your approval separately** (installs or outward actions):
- **Add `@playwright/test` as a dev dependency** so the reproductions become committed, repeatable specs (your global rule asks for that). The alternative is keeping them as `playwright-cli` scripts under `scripts/`, which needs no install.
- **Download Firefox and WebKit** through Playwright, about 200 MB.
- **R1 ships to the live site.** It needs a push and merge to `main`.

---

## 11. Recommended implementation order

1. **R1** Next patch on `main` (hotfix branch, separate PR). Most urgent and independent of the redesign.
2. **R2** preferences rewrite, with its tests first (TDD on the precedence rule and failure paths).
3. **R3 + R8** button gradient and contrast guard.
4. **R4** pause button semantics (depends on R2's disabled state).
5. **R5** focus in forced colours (shared controls, so it touches the live site's buttons too; visual result identical in normal mode).
6. **R7** preview gate.
7. **R6, R12** small fixes.
8. **R10, R11** contact hardening and unused-package removal (live-site behaviour, so separate commits).
9. **R9** Phase 03 requirements document.
10. Full re-verification (section 12), updated scores, then ask for Phase 02 approval.

---

## 12. Regression-testing plan

Every scenario below becomes a committed test (Playwright spec or CLI script, per the approval above) and runs against the production build:

| Area | Cases |
|---|---|
| Initialisation | Local storage blocked; session storage blocked; both; JS chunks blocked; JS delayed 5s; JS disabled. Each asserts the hero is visible by 3.5s, theme matches the OS when nothing is stored, and reduced motion leaves motion paused |
| Motion preference | The 8-step F02 sequence: user pause survives OS on/off and reload; under OS reduce the control is disabled and motion is off; storage blocked keeps the choice for the page view |
| Theme | Cycle, rapid clicks, persistence, OS change on System, explicit choice ignores OS, first paint without React, browser colour |
| Contrast | `check-contrast` script in lint (static), plus pixel sampling of the copper button at rest, mid-hover, hover end, focus and active in both themes |
| Accessibility | axe on `/design-system` in both themes at 390 and 1440 (0 violations); accessibility-tree snapshot of the pause button; forced-colours focus visible on every control |
| Layout | Overflow at 320 to 1920; reflow at 200% and 400%; CLS with delayed fonts < 0.1 |
| Isolation | Production build without the flag returns 404 for `/design-system`; `/` unchanged |
| Contact route | 400 on missing, oversized or malformed input; 429 on rate limit; SMTP not contacted in tests |
| Next patch | Build, `next/image` renders, `/opengraph-image` returns `image/png`, homepage smoke |
| Cross-browser | Full matrix in Firefox and WebKit if the download is approved |

---

## 13. Scores: Codex versus independent reassessment

| Category | Weight | Codex | Claude | Weighted (Claude) | Evidence and reasoning |
|---|---|---|---|---|---|
| Design-system architecture | 20% | 8 | 8 | 16 | Agree. Token naming, isolation and reuse work in practice: axe 0 in both themes, existing controls restyle untouched. Lost points: one ramp serves buttons and display text with different contrast needs (F03), and the docs claim was wrong |
| Theme implementation | 15% | 6 | 6 | 9 | Agree, for different reasons. Verified working: no flash, persistence, rapid switching, OS following. Confirmed defects: blocked local storage gives the wrong theme, and no-JS ignores the OS (F01, A5) |
| Motion architecture | 15% | 6 | **5** | 7.5 | Lower. F01 and F02 confirmed, plus A1 (reduced motion ignored with storage blocked) and A2 (UI and motion disagree, choice lost on reload). The token and reveal system itself works well |
| Accessibility | 15% | 6 | 6 | 9 | Agree. Gains: axe 0 violations, visible focus, reflow, no-JS content all verified. Losses found: F03 hover contrast, F04, forced-colours focus (A3), sticky bar at zoom (A4) |
| Responsive and typography | 10% | 7 | **8** | 8 | Higher. No overflow at six widths, reflow at 400%, font-swap CLS 0.025 with fonts delayed 2.5s. Not 9: Firefox and WebKit untested |
| Performance | 10% | 7 | 7 | 7 | Agree. CLS measured good, but no Lighthouse, bundle or real-network numbers yet |
| Maintainability and code quality | 5% | 8 | 8 | 4 | Agree. Small typed modules, lint and tsc clean; no automated tests yet |
| Build, dependencies and security | 5% | 5 | **6** | 3 | Higher. Build, lint and tsc now verified. Still low because the shipped framework version carries critical advisories on features in use |
| Production isolation | 5% | 8 | 8 | 4 | Agree. Live homepage verified unchanged; route ungated for a future merge (F08) |
| **Total** | 100% | **67.5** | | **67.5** | |

The totals match. The checks Codex couldn't run pass, which raised responsive and build. The extra motion defects lowered motion by the same amount.

**Projected after remediation:** about 88 to 90. To be measured, not assumed. Reaching 90 needs two things beyond code fixes:
- Firefox and WebKit verification (responsive 9).
- A Lighthouse or performance pass (performance 8 to 9).

Both need the browser download or a later phase.

---

## 14. Remaining risks and deferred work

| Item | Risk | Revisit when |
|---|---|---|
| Live host unknown | Image-optimizer RCE exposure on the current site can't be judged | Robert confirms the host (before R1 ships) |
| Firefox, WebKit, real devices, screen readers | Engine-specific bugs (`background-clip: text`, `opsz` axis, sticky) not ruled out | Browser download approval, or Phase 06 test matrix |
| No Lighthouse or real-network measurement | Performance score is estimated | Phase 06 performance pass, or earlier if approved |
| Nodemailer 7 → 10 major | Address-parser DoS until upgraded (mitigated by R10) | After R11 removes `next-auth`; before Phase 06 |
| Old homepage (F06) | Stays inaccessible without JS until replaced | Phase 03 delivery |
| Earlier deferrals in `phase-02.md` | Unchanged | Their listed triggers |

---

## 15. Readiness recommendation

**Not ready for Phase 03.**

| Approval condition | Status |
|---|---|
| No unresolved P0 | Met (none found) |
| No unresolved P1 | **Not met:** F01, F02, F03, plus the Next advisories on `main` |
| Production build | Met |
| Lint | Met |
| TypeScript | Met |
| Accessibility fundamentals independently verified | **Partly:** Chromium only; A3 and F03 open |
| Reliable motion and theme preferences | **Not met** (F01, F02) |
| Safe initialisation failure | **Not met** (F01) |
| Dependency risk documented | Met (this document) |
| Production isolation verified | **Partly:** homepage unchanged; route ungated (F08) |
| Weighted score ≥ 90 | **Not met** (67.5; projected 88 to 90 after remediation) |

**Recommendation:**
1. Approve R1 to R12 in the order in section 11.
2. Decide the three approval items in section 10: test runner, browser download, hotfix to `main`.
3. Confirm the live host.

After remediation and re-verification, Phase 02 comes back for approval with measured scores.
