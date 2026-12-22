# Portfolio 2.0: design and engineering notes

Everything written while redesigning [robert-bicknell.com](https://robert-bicknell.com): decisions, reviews and evidence.
**Code:** branch `redesign/portfolio-2`. The live site is still the previous version on `main` until the release.

## Start here

| To find | Read |
|---|---|
| How the site is built | [../architecture.md](../architecture.md) |
| What is left before release | [deferred.md](deferred.md) |
| The current phase, release and rollback | [phase-08.md](phase-08.md), [phase-08/release-plan.md](phase-08/release-plan.md) |
| Approved wording | [approved-copy.md](approved-copy.md) |
| How to run the tests | [../../tests/README.md](../../tests/README.md) |
| The repository cleanup | [repository-cleanup.md](repository-cleanup.md) |

## History (kept as a record, not updated)

| What | Where |
|---|---|
| Creative direction source | [../redesign-handoff/](../redesign-handoff/README.md) |
| Phase 01 concepts and the choice of Concept D | Below on this page, prototypes in `concepts/`, screenshots in `screenshots/` |
| Phase reports | `phase-02.md` to `phase-08.md`, `phase-03a.md` to `phase-03g.md` |
| Design refinements | `refinement-1.md` to `refinement-5.md` |
| Signature features | [hero-3.md](hero-3.md), [copper-quality.md](copper-quality.md), [copper-reveal.md](copper-reveal.md), [copper-tide.md](copper-tide.md) |
| Evidence (screenshots, recordings, measurements) | `evidence/`, and the folder named after each phase |

Measurements in these files were true when written. The current figures are in the latest phase report.

## Roadmap

| Phase | Status, 2026-12-21 |
|---|---|
| 01 Creative direction | Done: Concept D |
| 02 Design system | Done |
| 03 Homepage | Desktop design approved and locked: [refinement-3.md](refinement-3.md) |
| 04 Case studies | Design and content approved. Not yet approved for release: [refinement-4.md](refinement-4.md) |
| 05 Motion and transitions | **Closed 2026-12-20**, reviewed at 9.5/10: [phase-05.md](phase-05.md), [refinement-5.md](refinement-5.md) |
| 06 Phones and tablets | Done: [phase-06.md](phase-06.md) |
| 07 Speed, accessibility and security | Done, reviewed at 9.3/10: [phase-07.md](phase-07.md) |
| 08 Production readiness and release | In progress: 8E done, 8F (final checks) next. Release needs Robert's approval: [phase-08.md](phase-08.md) |

Everything postponed is in one list: [deferred.md](deferred.md). Each item is finished or accepted by Robert before release.

---

# Phase 01 report: creative direction and concept exploration (historical)

**Status:** **Concept D approved by Robert on 2026-12-17**, including the obsidian and metallic copper tokens and Big Shoulders as the display face. Phase 01 is closed. Phase 02 (design system foundation) is built and waiting for approval; see [`phase-02.md`](phase-02.md).
**Branch at the time:** `redesign/portfolio-2-phase-01` (local, no longer exists; its work continued on `redesign/portfolio-2`). Production files are unchanged.
**Source of truth:** [`../redesign-handoff/creative-direction-specification.md`](../redesign-handoff/creative-direction-specification.md) and [`../redesign-handoff/README.md`](../redesign-handoff/README.md)
**Date:** 2026-12-17

## How to view the prototypes

The prototypes load shared CSS/JS files, so open them through a local server rather than by double-clicking:

```powershell
python -m http.server 4310 --bind 127.0.0.1 --directory "docs/portfolio-2/concepts"
```

Then open http://127.0.0.1:4310/. Screenshots of every concept (both themes, 1440 px and 390 px) are in [`screenshots/`](screenshots/).

| File | What it is |
|---|---|
| `concepts/a-cinematic-editorial.html` | Concept A |
| `concepts/a-case-study.html` | Case-study route-transition demo (open it from Concept A) |
| `concepts/b-architectural-engineering.html` | Concept B |
| `concepts/c-sculptural-minimalism.html` | Concept C |
| `concepts/d-editorial-engineering.html` | **Concept D: A with B's parts (current direction)** |
| `concepts/shared/base.css` | Proposed tokens, header, buttons, motion primitives (shared by all three) |
| `concepts/shared/p2.js` | Theme, menu, pause control, reveals, keyword rotation, WebGL helper |

---

## 1. Direction after review: Concept D (A with B's parts)

> **Decision (2026-12-17):** Robert approved Concept D as the Portfolio 2.0 direction. This settles three items the spec (§12) lists as pending: final composition, palette contrast and typography fit. Still pending, and not to be inferred:
> - hero copy
> - the exact logo
> - the headshot treatment
> - featured projects
> - project screenshots
> - client permission
> - project scope
> - credentials
> - availability messaging
> - motion dependencies

**Robert's feedback (2026-12-17):**
- **Preferred base:** A, Cinematic Editorial.
- **Keep from B:**
  - Project spec sheet and index table
  - Capabilities diagram
  - Header name block
  - The interactive contour field, but not in a framed box beside the hero
- **Hero graphic:** A's copper ribbons.
- **Headline font:** A's condensed uppercase (Big Shoulders Display).

**What D is (`concepts/d-editorial-engineering.html`, screenshots `screenshots/d-*.png`):**

| Area | Comes from | Notes |
|---|---|---|
| Hero | A | Ribbons, condensed masked headline, keyword swap, pause control |
| Header | B | Grid RB monogram (now in A's display face) with name and role. Role line hides on mobile |
| Section heads | B structure, A type | Ruled top line, title left, short intro right |
| Selected Work | B layout, A motion | Spec sheet (category, role, stack, status) beside the media; index table below. A's clip-mask media reveal and the case-study route transition are kept |
| Capabilities | B | Toggle list plus request-flow diagram with scroll-drawn trace. The contour field is now **unframed and full-bleed behind the diagram**. A soft mask keeps it clear of all text, and the terrain lifts and brightens under the pointer |
| About | A | Masked monochrome portrait, narrative, service highlights |
| Not taken | B | Construction grid, Space Grotesk |

**Consequences to approve with D:**
- **Typography deviates from the spec.** Display type changes from Space Grotesk to Big Shoulders Display; Inter and IBM Plex Mono stay. Spec §2.3 says to "evaluate fit before locking", and this is that decision. Big Shoulders is on Google Fonts under the OFL.
- **Two WebGL canvases on one page.** The hero and Capabilities never share the screen, and each pauses offscreen, so only one renders at a time. The same device-tier fallback (§9) covers both.

**Obsidian and metallic copper pass (Robert's feedback, 2026-12-17):** "emphasize the obsidian and copper… a more metallic copper and deeper black." These token changes apply to D only for now and are proposed as the new tokens if D is approved.

| Token | Spec value | D value | Contrast on bg |
|---|---|---|---|
| Dark `--bg` | `#101115` | `#060608` | (base) |
| Dark `--surface` / `--elevated` | `#1C1E23` / `#272A30` | `#0E0F12` / `#17181C` | (surfaces) |
| Dark `--fg` | `#F1EDE6` | `#F3EEE7` | 17.54 |
| Dark `--muted` | `#A5A5AA` | `#A7A6AB` | 8.37 |
| Dark `--primary` | `#C78B65` | `#D4925F` | 7.79 |
| Dark `--border-control` | `#73767E` | `#6E7078` | 4.10 (3.88 on surface) |
| Light `--fg` | `#1D1E22` | `#0E0E11` | 17.26 |
| Light `--primary` | `#925332` | `#8A4A2A` | 6.08 (white on it 6.79) |

- **Copper ramp:** four stops per theme, used as a gradient. The darkest stop is kept at 4.8:1 on the background, so gradient text never drops below AA. In light mode every stop is at least 3.7:1, enough for large text. On the button, each stop is at least 5.3:1 against the white label.
- **Where the metal appears:**
  - The rotating headline keyword: a polished gradient with a slow light sweep, which stops when motion is paused
  - The primary buttons: light slides across them on hover
  - The monogram stroke
  - The section rules
  - The active-item markers
- **Obsidian:** a faint cool, glassy reflection on raised surfaces in dark mode, so the black reads as volcanic glass rather than flat black.
- **Shaders:**
  - Ribbons: darker bronze bodies with sharp white-hot highlights in dark mode; crisper ink on paper in light mode
  - Contour lines: a slow metallic glint that travels along them
- **Fallback:** in Windows high-contrast (forced colors), the gradients switch to system colours.
- **Restraint:** headings, body text and most UI stay plain. The metal appears only in the places listed above, so it stays special.

**Fixes made while building D** (also applied to the originals where shared):
- B's copper trace drew a final segment to nothing; it now ends at the database.
- The About heading's accessible name read "Discipline,carried forward" (missing space) in A and D.
- The contour field first ran behind the capability list and intro text; it is now masked to the diagram area on desktop and to the diagram's position on mobile.

---

## 1a. Original recommendation (before Robert's feedback)

**Recommended: Concept B, Architectural Engineering.** Two elements from the other concepts would be worth adopting, each needing your approval.

**Why B:**
- **It matches the spec's core aim.** The spec says the site should itself be "a credible engineering work sample." B shows engineering thinking directly: a request-flow diagram, a structured project spec sheet, and capabilities linked to the parts of the system they cover.
- **It works best for recruiters.** Role, stack, status and links sit in the same place on every project, and the index table is easy to scan. A and C ask the reader to work harder.
- **It needs no type changes.** It uses the spec's proposed fonts (Space Grotesk, Inter, IBM Plex Mono) as written. A needed a different display face to work.
- **Its hero is the cheapest to render.** The contour field is 2D noise, much lighter than C's raymarched sculpture. It still reacts to the pointer and the theme.
- **Light mode works without a rethink.** On warm paper the contours read as ink on drafting paper, which feels like its own art direction rather than an inverted dark mode (spec §2.2).

**Proposed borrowings (optional, each needs approval):**
1. **From A:** the masked portrait About section. It is the strongest "human" moment across all three concepts and uses the real portrait.
2. **From C:** the copper path drawn through Discover → Design → Engineer → Validate → Deliver, for the spec's Development Approach section (§4.7).

**Main risk with B:** it could feel cold or template-like if the grid and labels spread. To prevent that:
- Keep the construction grid at 55% of the decorative border colour.
- Use technical labels only where they carry information.
- Rely on the coordinated entrance and the contour field for the cinematic quality the spec asks for.

**Runner-up:** B's structure with C's sculpture as the hero. This is the most cinematic option, but it costs more GPU time and risks the "3D blob" trend. I'd only choose it if you feel B's hero isn't bold enough after seeing both.

---

## 2. Baseline audit (actual repo state on `bc9d14e`)

### 2.1 Build and tooling

| Check | Result | How it was checked |
|---|---|---|
| Production build | **Passes** (Next.js 16.2.6, Turbopack). Two warnings: the edge runtime on the OG image route disables static generation, and `metadataBase` is "not set" for one route (it *is* set in `page.tsx`, so the warning comes from another route; not traced yet) | `npx next build` |
| TypeScript | Passes as part of the build | same |
| Lint | **Broken.** `npm run lint` runs `next lint`, which Next 16 removed. It fails with "Invalid project directory … \lint" | `npm run lint` |
| Automated tests | None exist | repo search |
| Versions | next 16.2.6, react ^19.2.1, tailwindcss ^4.0.9, typescript ^5.4.3 | `package.json`, build output |

### 2.2 Runtime and hydration

| Issue (spec §8.1) | Status | Evidence |
|---|---|---|
| P0 mobile cycler overlap | **Reproduced** at 390 px ("Problem Solver" drawn over another word). Cause still unconfirmed; the handoff's suspected gradient clipping is plausible | `../redesign-handoff/screenshots/mobile-1-hero.png` |
| P0 ScrollReveal hydration warning | **Reproduced.** The dev log shows `data-animate … className="in-view"` mismatch | `next dev` log |
| P0 no reduced motion | **Confirmed.** No `prefers-reduced-motion` rule in any loaded stylesheet | Browser check of every CSS rule |
| P1 raster logo | **Confirmed, and worse than noted.** `src/app/icon.png` is 1408×768 and 1.6 MB, used as both favicon and header logo. `public/images/logo/logo.svg` is the **original template's own logo**, not an RB mark, so it can't be reused | `file`, SVG source |
| P2 sitemap domain, OG image conflict, `/error` route | Confirmed in code. Emitted OG tags not yet inspected in a browser | Code reading |

### 2.3 Accessibility (production build, 1440 px)

- **Contrast:** muted text fails AA. `#9b6b4f` on the background is 4.09:1, and on cards 3.73:1.
- **Headings:** the outline goes `h1` → `h3`. No section has an `h2`, because section titles are animated `span`s.
- **Navigation:** the three `<nav>` elements have no labels.
- **Skills toggle:** behaves as tabs but has no `role="tab"` or `aria-selected`.
- **Live regions:** six `aria-live` regions. On mobile they announce a new word every 3.5 s, indefinitely.
- **Mobile menu:** hidden links stay keyboard-focusable. They are moved off-screen with `transform`, not hidden. I found this by reading the code and haven't tested it with a keyboard.
- **Passes:** `lang="en"`, every image has `alt`, and the skip link exists.

### 2.4 Components: keep, adapt or replace

See §7 for the full retention plan.

---

## 3. The three concepts

All three share the spec's tokens, copy, header behaviour, theme system, pause control and motion timings. The differences are in composition, type treatment, the hero visual and how sections behave.

**Content rules followed:**
- Only content from the handoff or spec appears.
- Project media is a clearly labelled wireframe ("real project screenshot required").
- Unknown facts show as **"To confirm with Robert"**.
- The two unverified candidate projects (Dark Horde, Legacy Leaders 7) appear only as a named pending slot.

### Concept A: Cinematic Editorial

| Aspect | Treatment |
|---|---|
| Hero | Huge condensed uppercase headline left, copper "atmospheric ribbons" shader right, focal point away from text |
| Type | **Big Shoulders Display** (condensed title-card face) + Inter + Plex Mono. This tests an alternative to the spec's Space Grotesk |
| Work | Asymmetric. Flagship media spans 8 columns with a clip-mask reveal; secondary entry offset right; earlier projects as a quiet list |
| Section beyond hero | About: real portrait in monochrome with a copper soft-light wash, revealed by mask, alongside the spec's narrative and three service highlights |
| Motion | Choreographed entrance; masked headline lines; one rotating keyword; image mask + scale settle; **case-study View Transition demo** (title and media morph into the case-study page) |
| Screens | `screenshots/a-*.png` |

### Concept B: Architectural Engineering

| Aspect | Treatment |
|---|---|
| Hero | Headline left; framed "plate" right holding an illuminated contour field with corner ticks and a plain caption |
| Type | Spec type exactly: Space Grotesk 600, Inter, Plex Mono (used only for metadata and diagram labels) |
| Grid | A faint 12/8/4-column construction grid drawn behind the page; it draws in on load |
| Work | Flagship with a spec sheet (category, role, stack, status) beside the media; remaining projects in an accessible `<table>` with hover/focus row highlight |
| Section beyond hero | Engineering Capabilities: the four spec categories as toggle buttons. Selecting one highlights the matching nodes in a request-flow diagram (Browser → Next.js UI → API route → Database, plus Git → deploy). The copper trace draws as the section scrolls into view, without pinning |
| Screens | `screenshots/b-*.png` |

### Concept C: Sculptural Minimalism

| Aspect | Treatment |
|---|---|
| Hero | Raymarched copper sculpture (two interlocked, slowly twisting tori) on the right; small quiet nav; headline bottom-left; lots of negative space |
| Type | Space Grotesk 500, tight tracking, Inter body |
| Work | One project per band: large title over a rule, full-width media rising from a bottom mask, then a simple list |
| Section beyond hero | Development Approach: five numbered stages (a real sequence) joined by a copper path that draws on view. It turns vertical on mobile |
| Light mode | Brushed bronze reflecting warm paper rather than a darkened copy of the dark render |
| Screens | `screenshots/c-*.png` |

---

## 4. Self-review: issues found and fixed before presenting

| Concept | Weakness found | Fix |
|---|---|---|
| All | The prototype label covered the pause button and the mobile CTAs | Moved it left; hidden below 860 px |
| All | The flat header looked like a boxed rectangle when scrolled | Became a rounded floating surface with a height transition (spec §4.1) |
| All | Pointer glow used window coordinates, so it was misplaced in column-scoped canvases | Coordinates are now canvas-relative |
| A | The portrait never appeared, because a fully clipped element wasn't triggering IntersectionObserver | Reveals now watch the unclipped parent |
| A | A middle-dot meta string ("Team project · Web") | Rewritten as plain text |
| B | The contour shader filled regions instead of drawing lines (inverted line test) | Corrected the line test; boosted line strength in dark mode |
| B | The diagram had a meaningless browser-to-Git line, and deploy wasn't connected | Rewired to Git → deploy → Next.js UI |
| C | The sculpture covered "digital" in the headline. In light mode the text was unreadable | Canvas confined to the right 52%; camera pulled back so the object never meets the text |
| C | Jagged edges and a "chocolate" look | Higher render scale; reflective studio environment with highlight strips; separate light-mode material |
| C | An `<svg>` placed directly inside an `<ol>` (invalid HTML) | Wrapped outside the list |

### Scored evaluation (after fixes)

| Criterion | A, Editorial | B, Engineering | C, Sculptural |
|---|---|---|---|
| Originality and brand cohesion | Strong: distinctive type, but closest to "agency portfolio" convention | Strong when restrained; risk of template feel if labels spread | Strongest single image; risk of "3D object" trend |
| Recruiter usability | Good: clear hero, but project facts sit in prose | **Best**: consistent spec sheet, scannable index | Weakest: sparse nav, facts spread out |
| Technical credibility | Moderate | **Best**: shows system thinking | Shows graphics skill, not product engineering |
| Accessibility | Good. Condensed uppercase needs care at small sizes | Good. Real table and toggle buttons, diagram has title and description | Good. Quiet nav links have lower visual prominence (contrast still passes) |
| Responsive | Good. Ribbons move below the copy on mobile | Good. Grid steps 12/8/4, table reflows to stacked rows | Good. Sculpture sits above the copy on mobile |
| Performance feasibility | Moderate: 7-band shader at 30/20 fps | **Best**: 4-octave noise, 30/15 fps | Heaviest: 56-step raymarch, needs a device-tier fallback |
| Maintainability | Good | **Best**: content maps directly onto the spec's data model | Good |

---

## 5. Proposed design tokens and typography

### 5.1 Colour

The spec's §2.2 values are used unchanged. I checked every text pair (WCAG 2.2 AA, normal text needs 4.5:1):

| Pair | Dark | Light |
|---|---|---|
| Foreground on background | 16.17 | 14.91 |
| Muted on background | 7.69 | 5.61 |
| Muted on surface | 6.80 | 6.27 |
| Muted on elevated | 5.86 | **5.00** (lowest passing pair) |
| Primary on background | 6.57 | 5.36 |
| Primary on elevated | 5.01 | 4.78 |
| Primary foreground on primary (buttons) | 6.57 | 5.99 |
| Decorative border on background | 1.47 | 1.27 (decorative only, never for controls) |

**Proposed additions** (in `concepts/shared/base.css`):

| Token | Dark | Light | Why |
|---|---|---|---|
| `--border-control` | `#73767E` (4.15 on bg) | `#857E75` (3.59 on bg) | Inputs and buttons need ≥3:1 (WCAG 1.4.11). The decorative border fails this |
| `--status` | `#6FA593` (6.72) | `#3F6F60` (5.15) | Verdigris, copper's natural patina. Used only for "pending / to confirm" states |
| `--overlay` | `rgba(16,17,21,.72)` | `rgba(245,242,237,.78)` | Media overlays and the menu scrim |
| `--graphic-base/-accent/-hi` | RGB triples | RGB triples | Passed into WebGL, so graphics follow the theme from one source (spec §2.2) |

### 5.2 Typography

- **Recommended:** keep the spec set. Space Grotesk 500–600 for display, Inter 400–600 for body and UI, IBM Plex Mono 400–500 for metadata.
- **Concept A's Big Shoulders Display** proved the condensed alternative works for oversized editorial type. It doesn't suit B's structured content, so I'd only adopt it if A is chosen.
- **Fluid sizes used** (within the spec's §2.3 ranges):
  - Hero: `clamp(2.6rem, 5.9vw, 6rem)`
  - Section titles: `clamp(2.2rem, 4.6vw, 4.25rem)`
  - Body: 17–18 px
  - Metadata: 12–13 px
- **Layout:** the hero headline reserves a fixed line box. The keyword swaps inside a clipped `inline-grid`, so no reflow happens.

### 5.3 Motion tokens

| Token | Value |
|---|---|
| `--dur-micro` | 180ms |
| `--dur-component` | 380ms |
| `--dur-section` | 600ms |
| `--dur-image` | 600ms |
| `--dur-theme` | 320ms |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` (arrivals) |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` (state changes) |

The entrance follows the spec's §5.1 offsets exactly: brand 0 ms, background 50 ms, label 220 ms, headline 340 ms, copy 700 ms, CTAs 850 ms. Everything settles by about 1.4 s.

---

## 6. Motion feasibility

All of these were built in the prototypes unless marked otherwise. "Verified" means checked in Chromium through Playwright: screenshots, plus scripted checks of the menu, theme, reduced motion and live regions.

| Effect | Approach | Mobile | Reduced motion | Fallback | Performance | Status |
|---|---|---|---|---|---|---|
| Coordinated hero entrance | CSS transitions with spec delays; JS only adds `.entered` | Same timing | Content shown statically | Content visible if JS fails (2.5 s failsafe drops the hidden state) | Transform/opacity only | **Built, verified** |
| Theme-aware procedural background | One WebGL1 helper; theme RGB passed as uniforms; redraws on theme change | Lower resolution (0.4–0.9×) and 15–24 fps | One still frame | CSS gradient fallback; context-loss handling | Suspends offscreen, when the tab is hidden, or when paused | **Built, verified in both themes**. Context loss and no-WebGL paths are coded but **not tested** |
| Masked typography reveals | `overflow: hidden` lines, translateY 108% → 0, one-time | Same | Static | Visible without JS | Cheap | **Built, verified** |
| Selective keyword transitions | Clipped vertical swap every 2.8 s; stable text in `sr-only`; visual copies `aria-hidden` | Same | Stopped | Shows first keyword | Cheap | **Built, verified**: 0 live regions, pause button works (WCAG 2.2.2) |
| Cinematic project image reveals | `clip-path` inset + inner scale settle, observed via unclipped parent | Same | Static | Visible without JS | Clip-path is composited in Chromium; Safari not tested | **Built, verified (Chromium)** |
| Case-study route transitions | Cross-document View Transitions (`@view-transition`) with shared `view-transition-name` on title and media | Same | Disabled via media query | Normal navigation in unsupported browsers | Browser-native | **Built (A only)**. Chromium supports it; Firefox and Safari fall back. **Next.js App Router integration not prototyped yet**; that needs a check in Phase 05 |
| Scroll-responsive technical diagrams | SVG stroke-dashoffset tied to section progress, read once per animation frame; native scroll, no pinning | Same, static after drawn | Fully drawn | Fully drawn | One rAF-throttled read per scroll | **Built (B), verified** |

**Dependencies:** none added. Everything above is plain CSS plus a 186-line shared script and small per-concept scripts. Motion for React, GSAP and Three.js weren't needed for any effect, which matches spec §5.3.

---

## 7. Component and asset retention plan

| Existing | Decision | Reason |
|---|---|---|
| `ui/animated-shader-hero.tsx` | **Adapt the architecture, replace the shader and lifecycle** | The renderer pattern is sound. Problems: the canvas is `fixed` behind the whole page; it doesn't pause offscreen, when paused, or under reduced motion; it has no context-loss handling; its colours are hard-coded. The prototype `P2.glCanvas` helper shows the replacement. Shader credit "Matthias Hurrle (@atzedent)" is in the source, but **no license is recorded**: confirm before reusing any of its GLSL. The new shaders are original |
| `ui/gooey-text-morphing.tsx` | **Replace** | Blur-threshold morphing hurts readability at hero sizes and runs every section heading forever. The spec allows rotation only in the hero. The clipped keyword swap reads better and costs less |
| `ui/mobile-text-cycler.tsx` | **Replace** | Overlap bug reproduced, plus indefinite live announcements. The shared keyword component covers both breakpoints |
| `ui/bento-grid.tsx` | **Retire for Concept B; adapt only for capabilities if A or C wins** | B's capabilities work better as an interactive list paired with the diagram than as cards. The spec warns against repetitive card grids |
| Header | **Refactor** | Keep the idea of the header changing on scroll; replace the layout-shifting logo collapse with the stable floating surface. Add a labelled nav, a real mobile disclosure (Escape, focus return, hidden when closed) and the theme switch |
| ScrollReveal | **Rebuild** | Content must stay visible before hydration. Reveals should be opt-in per component, so the global DOM-mutation pattern goes |
| Projects Swiper | **Remove** | Freely scrolling showcases replace the 500vh pin. Drop Swiper once nothing imports it (Phase 06) |
| Glass cards | **Consolidate** | Into surface primitives (`surface`, `elevated`) |
| shadcn `button/input/label/textarea/card/badge` | **Keep and restyle** | Used by the contact form |
| Logo | **Needs a decision** | `icon.png` is a 1.6 MB raster; `logo.svg` is a template leftover. The prototypes use three throwaway monograms. A real RB vector mark is required |

**21st.dev and external components:** I didn't integrate any. Every Phase 01 effect was achievable with CSS and one small WebGL helper, so a component library would only have added dependencies. I also didn't browse 21st.dev for candidates in this phase. If you want specific components evaluated (for example a theme switch or text reveal), I'll assess source, license, dependencies, SSR and reduced motion per spec §7 in Phase 02 and record provenance.

---

## 8. Open content questions (owner decisions)

1. **Concept:** B as recommended, with or without the two borrowings? Or A, C, or the B + C-hero hybrid?
2. **Featured projects:** which are approved to publish? For Dark Horde and Legacy Leaders 7, please confirm:
   - your actual contributions
   - status
   - client permission (LL7)
   - public screenshots
3. **Warriors Blood Coffee:** what was your individual role, and is there a screenshot or live link? The repository sits under a teammate's account.
4. **Hero copy:** answered 2026-12-18. Robert replaced the draft with "Driven by curiosity. Built with purpose." See [approved-copy.md](approved-copy.md).
5. **Identity label:** the spec writes it in uppercase with an em dash. The prototypes use "Robert Bicknell, full-stack developer" in sentence case for readability. Which do you prefer?
6. **Logo:** is there an existing RB vector mark, or should Phase 02 include designing one?
7. **Headshot:** is the monochrome + copper treatment in Concept A acceptable?
8. **ERA Academy and credentials:** has the course been completed? Are the COITB HTML/CSS, JavaScript, ReactJS and MySQL certificates confirmed, and what is the Python status?
9. **Development Approach copy:** do the draft stage descriptions in Concept C reflect how you actually work?
10. **Availability messaging** for the contact section: is "open to opportunities" still accurate?

## 9. Implementation risks

| Risk | Impact | Mitigation |
|---|---|---|
| No real project screenshots | Selected Work can't ship (spec forbids placeholders) | Collect assets before Phase 03; publish fewer projects rather than fake ones |
| WebGL cost on low-end phones | Jank, battery drain, poor INP | Device-tier check (`hardwareConcurrency`, `deviceMemory`, a first-frame timing probe) that falls back to the static image; already capped at 15–24 fps on mobile |
| View Transitions with App Router | Route transition may not work through Next's client router | Treat as progressive enhancement; verify in Phase 05 before committing to the design |
| Light-mode art direction drifts | Spec requires equal QA for both themes | Every Phase 02–05 review includes both themes at 390 and 1440 px |
| Lint is broken | Phase 06 "lint passes" gate can't be met | Migrate to the ESLint CLI with a flat config (separate, small change, Phase 02) |
| Shader license unknown | Legal or attribution exposure if old GLSL is reused | Don't reuse it unless the license is confirmed; the new shaders are original |
| Google Fonts loaded by URL in the prototypes | Not production-ready | Production uses `next/font` (spec §2.3) |
| Untested paths | No-JS, WebGL failure, Firefox/WebKit, real devices, screen readers | Not run in Phase 01. They are scheduled in the spec's §9 matrix for Phase 06 |

---

## 10. What was and wasn't checked

- **Run:**
  - Production build
  - Lint (broken)
  - Dev-server hydration log
  - Structural accessibility checks
  - Contrast maths
  - Chromium screenshots of every concept in both themes at 1440/390 px
  - Scripted checks on all three concepts: menu, Escape, focus return, theme persistence and `theme-color`, reduced-motion behaviour, zero live regions
- **Not run:**
  - Firefox and WebKit
  - Physical devices
  - Screen readers
  - JS-disabled browsing
  - Forced WebGL failure
  - Lighthouse
  - Performance profiling
- **Not changed:** production homepage, contact backend, dependencies, legacy files.
