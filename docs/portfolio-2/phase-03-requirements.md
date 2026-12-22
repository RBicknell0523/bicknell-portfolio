# Portfolio 2.0, Phase 03: Acceptance requirements

**Status:** Requirements only. Phase 03 has **not** started and needs separate approval.
**Source:** Phase 02 remediation item R9, from findings F06 (old homepage) and A4 (sticky header covers focus).
**Applies to:** the new homepage `/`, its header, footer and contact form, and every shared component it introduces.
**Standard:** WCAG 2.2 Level AA. Lab and automated results support conformance; they do not prove it on their own.

Each requirement lists:
- what must be true,
- the WCAG 2.2 criterion it serves,
- how it is checked (the existing Playwright suite under `tests/` is the default harness).

---

## 1. Release blockers

Phase 03 isn't done until every one of these passes in Chromium, Firefox and WebKit, in both themes.

| # | Requirement | WCAG 2.2 | Check |
|---|---|---|---|
| B1 | All page content is in the server HTML and stays visible with JavaScript **off** | 1.3.1, 4.1.2 (robustness) | JS-disabled context: visible text ≥ 90% of JS-on text; the h1 and every section heading are present |
| B2 | Content stays visible if hydration **fails** or arrives late; nothing is hidden waiting for an animation | 2.2.2, 1.3.1 | `failHydration` / `delayHydration` helpers: all `[data-enter]` opacity is 1 within 3.5 s |
| B3 | axe-core reports **0 violations** | multiple | `accessibility.spec.ts` pattern at 390 and 1440 px, dark and light |
| B4 | Every keyboard stop shows a **real outline** (not only a box-shadow) ≥ 2 px with ≥ 3:1 contrast, and it stays visible in forced-colors mode | 2.4.7, 1.4.11 | Outline walker plus the forced-colors test |
| B5 | A focused element is never fully hidden under the sticky header or any overlay | **2.4.11** Focus Not Obscured (Minimum) | Header sets `scroll-padding-top` (via `--sticky-offset`); tested at 100, 150, 200 and 400% zoom and at 639/641 px |
| B6 | Text and controls meet contrast: 4.5:1 normal text, 3:1 large text, borders, focus and icons | 1.4.3, 1.4.11 | `npm run check:contrast` (tokens) plus rendered sampling for gradients and images |
| B7 | Pointer targets are at least **24 × 24 px** (or have equivalent spacing); slider dots and icon links included | **2.5.8** Target Size (Minimum) | Target-size test at 390 px |
| B8 | Content reflows at 320 CSS px with no horizontal scroll (except data tables or code) | 1.4.10 | Responsive spec at 320 px and at 400% zoom on 1280 px |
| B9 | Moving or auto-changing content (hero, rotating word, shader, carousels) can be **paused**, and respects `prefers-reduced-motion` from first paint and on change | 2.2.2, 2.3.3 (AAA, adopted) | Motion spec: OS change mid-session; user pause survives OS changes |
| B10 | No-JS theme follows the OS colour scheme; stored theme applies before first paint | 1.4.3 (both themes stay compliant) | Progressive-enhancement spec |

## 2. Structure and semantics

| # | Requirement | WCAG 2.2 | Check |
|---|---|---|---|
| S1 | One `h1` (the name or the hero statement); heading levels never skip | 1.3.1, 2.4.6 | Heading-order test |
| S2 | Landmarks: one `header`, one `main`, one `footer`. Every repeated `nav` has a unique `aria-label` (e.g. "Primary", "Footer") | 1.3.1, 2.4.1 | axe `landmark-unique`, `region` |
| S3 | A visible-on-focus skip link is the first keyboard stop and moves focus to `main` | 2.4.1 | Keyboard test |
| S4 | Decorative copies (masked lines, rotating words, ribbons) are hidden from assistive tech; the real text is read once and copies once | 1.3.1, 1.3.2 | A6 test pattern: accessible name equals visible text |
| S5 | Existing anchors `#about`, `#projects`, `#contact` keep working (or have aliases) | 2.4.5 | Anchor tests land below the header |
| S6 | The page `lang` is set; link text makes sense out of context; external links say they open a new tab | 3.1.1, 2.4.4 | axe plus a manual review |

## 3. Header and navigation

| # | Requirement | WCAG 2.2 | Check |
|---|---|---|---|
| H1 | A sticky header is used only where it fits (≥ 48rem wide **and** ≥ 32rem tall); otherwise it scrolls away | 2.4.11, 1.4.10 | Zoom matrix |
| H2 | Shrinking the header on scroll causes no layout shift and doesn't remove controls | 2.4.3 | CLS check while scrolling ≤ 0.1 |
| H3 | Mobile menu is a disclosure or a modal dialog: Escape closes it, focus returns to the trigger, focus is trapped only if modal | 2.1.1, 2.1.2, 2.4.3 | Keyboard test |
| H4 | Theme switch: a stable name that includes the current state ("Theme: Light. Switch to Dark") | 4.1.2 | Theme spec |
| H5 | The pause-motion control has a stable name, `aria-pressed` and a visible state word (not only an icon) | 4.1.2, 1.4.1 | Pause-control test |

## 4. Contact form

The server-side validation from R10 (`src/lib/contact.ts`) is the contract. The form must match it.

| # | Requirement | WCAG 2.2 | Check |
|---|---|---|---|
| C1 | Every field has a visible `<label>`; required fields are marked in text, not only by colour | 1.3.1, 3.3.2 | axe `label` plus a visual check |
| C2 | Client limits match the server: name 100, email 254, message 5,000 characters; `type="email"`, `autocomplete="name"` / `"email"` | 1.3.5, 3.3.1 | Unit test that imports `CONTACT_LIMITS` |
| C3 | Errors are shown next to the field, say how to fix it, are linked with `aria-describedby`, and focus moves to the first invalid field on submit | 3.3.1, 3.3.3 | Form-state tests |
| C4 | Sending, success and failure states are announced (`role="status"` / `aria-live="polite"`); the button can't double-submit | 4.1.3 | Form-state tests with a mocked `/api/contact` (`page.route`) |
| C5 | Tests never send real email: browser tests mock the route, server tests use a fake sender | spec §8.2 | Review: no test posts a valid payload to a live server |
| C6 | Abuse protection is decided before release (see the remediation report, R10): Vercel Firewall rate rule, a honeypot field, or a hosted store. **No in-memory limiter** | spec §8.2 | Decision recorded in Phase 06 |

## 5. Motion and media

| # | Requirement | WCAG 2.2 | Check |
|---|---|---|---|
| M1 | No flashing more than 3 times per second | 2.3.1 | Manual review of the shader and transitions |
| M2 | The hero shader / canvas has a static fallback when WebGL is missing or reduced motion is on; content never waits for it | 2.2.2 | WebGL-disabled run |
| M3 | Images have meaningful `alt` text, or `alt=""` when decorative; there are no placeholder or stock project images (spec §7) | 1.1.1 | axe `image-alt` plus a content review |
| M4 | Metal (gradient) text is used only at large sizes: ≥ 24 px, or ≥ 18.66 px bold | 1.4.3 | `check-contrast.mjs` (lowest `--metal` stop is ≥ 3:1) |

## 6. Performance (lab targets, measured, not assumed)

| Metric | Target | Notes |
|---|---|---|
| Lighthouse Performance | ≥ 90 | Median of 5 runs, mobile profile; record device and throttling |
| Lighthouse Accessibility | 100 | Doesn't replace B3–B10 |
| Lighthouse Best Practices | ≥ 95 | |
| Lighthouse SEO | ≥ 95 | 100 expected once the page is indexable |
| LCP (lab) | ≤ 2.5 s | Hero text, not the canvas, must be the LCP element |
| CLS (lab) | ≤ 0.1 | Includes late fonts and keyword swaps |
| INP | ≤ 200 ms | **Field** metric: measured after release, not claimed from lab runs |

## 7. Evidence required at the Phase 03 gate

- `npm run lint` (ESLint plus the contrast check), `npx tsc --noEmit`, `npm run build`: all pass.
- `npm run test:e2e`: all three browsers, with the result counts recorded.
- Screenshots at 390 and 1440 px in both themes, saved under `docs/portfolio-2/evidence/phase-03/`.
- The Lighthouse median table, with raw JSON kept.
- Any requirement not met is listed as an explicit exception for the owner to approve. Silent omissions aren't allowed.
