# Portfolio 2.0, Phase 02: Design system foundation

**Status:** Built and waiting for Robert's approval (spec §10 exit gate: "Design system approved").
**Branch:** `redesign/portfolio-2-phase-01` (local, not pushed).
**Live site:** unchanged. The new system runs only on a separate preview route.
**Date:** 2026-12-17

## How to view it

```powershell
npm run build
```

```powershell
npx next start -p 3100
```

Then open http://127.0.0.1:3100/design-system. The page is marked `noindex, nofollow` and nothing links to it.

Screenshots: [`screenshots/phase-02/`](screenshots/phase-02/).

## What the preview page shows

| Section | What to check |
|---|---|
| Hero specimen | Display type, entrance timing, copper keyword swap, copper and outline buttons |
| Colour | Every token in both themes side by side, with live hex values and contrast results |
| Typography | Hero, section, project, body and metadata sizes |
| Copper and controls | Button variants, metal text, badges, form inputs |
| Motion | Timing tokens, masked heading, media reveal, fade |
| Layout | 12/8/4-column grid, container, gutter and section spacing |

## Decisions made in this phase

### Theme switching: custom script, not next-themes

| | next-themes | Custom (chosen) |
|---|---|---|
| License | MIT | Project code |
| Latest release | 0.4.6, 2025-03-11 (21 months old) | n/a |
| Repository activity | Last commit 2025-05-31, 74 open issues, not archived | n/a |
| React 19.2 | Open bugs #385, #387, #397: dev error "Encountered a script tag while rendering React component". The fix (exported `ThemeScript`) is merged but unreleased | Script rendered by a Server Component layout, so the warning doesn't apply |
| Size | 34 KB unpacked, no dependencies | 87 lines across `lib/theme-script.ts` and `lib/theme.ts` |
| Dependency added | Yes | None |

The custom version is a port of the approved prototype's logic. It is checked in a real browser:
- No flash of the wrong theme
- System, Light and Dark persist across reloads
- Follows OS changes while set to System
- Updates the browser UI colour

**Revisit trigger:** if next-themes ships a release that fixes the React 19.2 issues, compare again before Phase 06.

### Isolation: a second root layout

`src/app/(preview)/layout.tsx` is its own root layout. It loads `src/styles/design-system.css`, the new fonts and the theme script. The live site keeps `src/app/(site)/layout.tsx` and `src/styles/tailwind.css` until Phase 03 moves it across.

### Token names follow shadcn/ui

Examples:
- `muted` is the raised fill.
- `muted-foreground` is secondary text.
- `input` is the control border.
- `ring` is the focus outline.

Because of this naming, the existing `ui/` controls (Button, Input, Textarea, Label, Badge, Card) restyle with no edits to their files. The only addition is a `metal` Button variant. It is inert on the live site, because the utility it uses exists only in the new stylesheet.

### Fonts

- **Display:** Big Shoulders. Google renamed "Big Shoulders Display" to "Big Shoulders", which now has an optical-size axis. The display style is set with `opsz 72`.
- **Body:** Inter.
- **Metadata:** IBM Plex Mono 400 and 500.
- All three load through `next/font`.
- Next.js has no fallback metrics for Big Shoulders, so the fallback is plain `Arial Narrow`. Layout shift while the font loads has not been measured yet; see deferred items.

## Files

| File | Change |
|---|---|
| `src/styles/design-system.css` | New. Tokens for both themes, Tailwind theme mapping, type scale, layout tokens, `grid-site`, `text-metal`, `btn-metal`, `rule-metal`, `surface-glass` |
| `src/styles/motion.css` | New. Timing and easing tokens, entrance, mask, clip and fade reveals, keyword swap, metal sheen, reduced-motion override |
| `src/lib/theme-script.ts` | New. Blocking head script (theme and motion classes before first paint) |
| `src/lib/theme.ts` | New. Theme store, `useThemePref`, `setThemePref`, `syncThemeColor` |
| `src/lib/motion.ts` | New. Pause store, `useMotionPaused`, follows reduced-motion changes |
| `src/components/motion/` | New. `EntranceController`, `Reveal`, `MaskLines`, `KeywordRotator` |
| `src/components/layout/` | New. `Container`, `Section`, `SectionHead` |
| `src/components/ui/theme-toggle.tsx`, `pause-motion-button.tsx` | New controls |
| `src/components/ui/button.tsx` | Added `metal` variant (additive) |
| `src/lib/utils.ts` | `cn` now knows the named type sizes, so `text-section` and `text-foreground` don't cancel each other out |
| `src/app/(preview)/layout.tsx`, `design-system/page.tsx`, `design-system/TokenSwatch.tsx` | New preview route |
| `eslint.config.mjs`, `package.json`, `package-lock.json`, removed `.eslintrc.json` | Lint fixed for Next 16 (see below) |
| `src/components/Portfolio/About/index.tsx`, `Contact/index.tsx`, `ui/animated-shader-hero.tsx`, `ui/gooey-text-morphing.tsx` | Lint errors fixed, no visible change (see below) |

### Lint repair

`next lint` was removed in Next 16, so `npm run lint` failed. Changes:
- `eslint-config-next` 15.2.1 → 16.2.6, matching the installed Next. This upgrades an existing dev dependency; nothing new was added.
- New flat config in `eslint.config.mjs`.
- The script is now `eslint .`.

The repaired lint then reported 18 errors in existing code:
- **5 unescaped apostrophes** in the About and Contact sections. Fixed with `&apos;`; the rendered text is identical.
- **12 `any` casts** in the shader hero. Replaced with a typed uniform map.
- **1 ref written during render** in the gooey text component. The write now happens in an effect, and the unused disable comment was removed.

These two components are scheduled for replacement anyway (see the Phase 01 retention plan), but lint now passes cleanly.

## Checks run

| Check | Result |
|---|---|
| `npm run lint` | Passes, 0 problems |
| `npx next build` | Passes. `/design-system` is prerendered static. Same two warnings as the Phase 01 baseline (edge runtime on the OG image, `metadataBase`) |
| TypeScript | Passes as part of the build |
| Browser console on `/design-system` and `/` | 0 errors, 0 warnings |
| Theme cycle | System → Light → Dark → System; data attribute, label and browser colour all update |
| Theme persistence | A stored "light" choice survives reload, and the browser colour matches it |
| Keyword | Rotates about every 2.8s; stops when "Pause motion" is pressed, which also sets `aria-pressed="true"` |
| Screen readers | Hero has one stable sr-only sentence; 0 `aria-live` regions |
| Reduced motion | No hidden states, entrance content fully visible, masks at rest, motion paused by default |
| Contrast | Read live from the stylesheet on the page; every flat text token passes 4.5:1, and control border and focus pass 3:1, in both themes. **Corrected in remediation (F03):** this check did not cover gradients. The light metal button fell to 4.10:1 on hover; it now uses `--metal-button` (≥ 5.10:1), and `scripts/check-contrast.mjs` plus `tests/design-system/contrast.spec.ts` guard it. See `phase-02-remediation-report.md` |
| Live homepage | Renders as before (title, hero, dark theme) |

**Bugs found and fixed during checks:**
- **Keyword:** the next word's tops peeked below the active word. Inactive words now also fade.
- **Theme toggle:** fast repeat clicks reused a stale value. It now reads the live preference at click time.
- **Browser colour:** an explicit choice that differed from the OS wasn't reflected after reload. It now syncs on load.

## Deferred items (registered here, with the trigger to revisit)

| Item | Why deferred | Revisit when |
|---|---|---|
| Site header and footer (monogram, nav, mobile menu) | They are homepage surfaces; spec Phase 03 | Phase 03 start |
| Move the live site onto `design-system.css`, retire `tailwind.css`, drop Plus Jakarta Sans and DM Sans | Changing it now would half-restyle the old homepage | Phase 03 start |
| WebGL helper (ribbons, contour field) | Spec Phase 05, cinematic graphics | Phase 05 start |
| `/design-system` route: keep behind noindex or remove before release | Needed for approvals during Phases 02 to 05 | Phase 06 cleanup |
| Font-swap layout shift for Big Shoulders (no metric overrides) | Needs a Lighthouse or CLS measurement on real content | Phase 06 performance pass |
| No-JS browsing, Firefox, WebKit, physical devices, screen readers | Not run in this phase | Phase 06 test matrix (spec §9) |
| `npm install` reported existing audit vulnerabilities | Not investigated; unrelated to this change | Phase 06 security pass |
| next-themes comparison | Its React 19.2 bugs are unreleased-fixed | A new next-themes release, or Phase 06 |
