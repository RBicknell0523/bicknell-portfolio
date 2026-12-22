# How the site is built

A short map for a developer opening the repository for the first time. Every system below links to the record of why
it was built that way. The comments at the top of each file explain the less obvious decisions.

## Shape

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui primitives
- **Pages:** six static pages (the homepage and five case studies), a 404 page, two API routes
- **No client-side router tricks:** links are ordinary links, every page loads in full, and the browser animates the change
- **Server work:** only the contact form and the content policy reports

```text
src/
├── app/            Routes: layout, homepage, work/[slug], not-found, sitemap, robots, api/contact, api/csp-report
│                   design-system/ is a development page, a 404 unless ENABLE_DESIGN_PREVIEW=1
├── components/
│   ├── layout/     Container, Section, the sticky-header offset
│   ├── motion/     Scroll reveals, masked lines, keyword rotation, entrance, the Copper Tide edge
│   ├── site/       The page sections and case study parts
│   └── ui/         shadcn/ui primitives restyled by the design tokens (button, input, label…)
├── content/        All wording and project data: site, projects, about, contact
├── lib/            The systems below, plus contact validation and small helpers
└── styles/         design-system.css (tokens, imports the rest), motion, travel, site, capabilities, copper-reveal, copper-tide
public/images/      Project screenshots, ribbon stills, link-preview pictures, the portrait
scripts/            Picture generation, contrast check, test and Lighthouse runners (development only)
tests/              Playwright: unit, API and browser tests (tests/README.md)
```

## The systems

### Theme and motion preferences

**Files:** `lib/theme-script.ts`, `lib/theme.ts`, `lib/motion.ts`, `lib/safe-storage.ts`

- A small blocking script in `<head>` sets the theme and the motion state before the first paint, so there is no flash
  of the wrong theme. No theme library: next-themes was assessed and not adopted ([phase-02.md](portfolio-2/phase-02.md)).
- Motion has one rule: paused when the system asks for reduced motion **or** the visitor pressed Pause motion. Everything
  that moves reads that one signal.
- A failsafe removes every hidden "before" state if React hasn't started within 3 seconds, so content can never stay hidden.
- Storage can be blocked by the browser; every read and write survives that.

### The copper hero

**Files:** `lib/copper-engine.ts` (the drawing), `lib/copper-ribbons.ts` (the page's side), `lib/copper.worker.ts`,
`components/site/HeroRibbons.tsx`. Record: [hero-3.md](portfolio-2/hero-3.md), [copper-quality.md](portfolio-2/copper-quality.md)

- An original WebGL 1 shader, no library: four strips of sheet metal at different depths that follow the pointer.
- **Drawn in a worker** (OffscreenCanvas) where the browser allows it: setting up graphics on the page froze it for up to
  425 ms. The page only measures, watches the pointer and theme, and sends what changed.
- **Steps down, never breaks:** worker, then the same engine on the page on a fresh canvas, then a static glow that is
  in the server HTML from the start. A worker that never draws, a lost graphics context and a device that can't keep up
  each have a tested path.
- **Adaptive quality:** resolution follows the screen and a pixel budget; a long slow spell holds a still frame.
- Paused or reduced motion draws one still frame.

### The Copper Reveal

**Files:** `lib/reveal-script.ts` (when), `styles/copper-reveal.css` (how), `components/site/CopperReveal.tsx` (the layer).
Record: [copper-reveal.md](portfolio-2/copper-reveal.md)

- A short opening drawn from the logo paths, once per tab, only when the visit starts on the homepage.
- CSS only once it starts. The layer is shown only when the head script sets `html[data-opening]`, so if that script
  fails, visitors simply get the homepage.
- Any sign the visitor wants the page (press, key, scroll, focus) ends it at once.

### The Copper Tide

**Files:** `lib/copper-tide.ts`, `components/motion/CopperTideEdge.tsx`, `styles/copper-tide.css`.
Record: [copper-tide.md](portfolio-2/copper-tide.md)

- The theme change as a wave from the theme button: the theme change's own view transition, shaped with a growing
  clip path, with a thin copper edge on the boundary.
- Steps down: no view transitions, the theme simply changes; a shape that can't animate, the approved cross-fade.
  Another click, Pause motion, a resize or leaving the page ends it at once in the new theme.

### Travel between pages

**Files:** `lib/travel-script.ts`, `styles/travel.css`. Record: [phase-05.md](portfolio-2/phase-05.md), [refinement-5.md](portfolio-2/refinement-5.md)

- Cross-document view transitions: the browser animates between full page loads, including Back and Forward.
- The script only names what both pages share (the title words, the project picture, the header) just before the switch.
  Browsers without the feature get a normal page load.

### Pages restored by Back

**Files:** `lib/theme-script.ts`, `lib/reveal-script.ts`, `components/motion/EntranceController.tsx`. Record: [refinement-5.md](portfolio-2/refinement-5.md)

- A page restored from the browser's cache comes back as it was left. Theme and pause are read again before it shows,
  and an opening, wave or entrance that was mid-way is not replayed.

### Capabilities scroll story

**Files:** `components/site/CapabilityStory.tsx`, `lib/capability-story.ts`, `styles/capabilities.css`

- One button followed from design to release over three short scrolls. All text stays in the page for screen readers;
  without JavaScript or on very short screens it is a plain list.

### Contact form and endpoints

**Files:** `components/site/ContactForm.tsx`, `lib/contact.ts`, `lib/contact-rules.ts`, `app/api/contact/route.ts`,
`lib/read-limited.ts`, `app/api/csp-report/route.ts`, `lib/report-log.ts`. Record: [phase-08.md](portfolio-2/phase-08.md)

- The browser and the server share the field limits and messages (`contact-rules.ts`); the server checks again,
  more strictly, before anything is sent. Nodemailer sends through Gmail (`GMAIL_USER`,
  `GMAIL_APP_PASSWORD`, see `.env.example`).
- Protections: a hidden field for bots, cross-site posts refused, bodies read only up to a limit, a duplicate guard keyed
  by a per-message id, send timeouts, and a Vercel Firewall rate limit (log only for now).
- Security headers and a report-only content policy are in `next.config.js`.

## Keeping it working

- `npm run lint`: ESLint and a contrast check of every colour pair in both themes
- `npm run test:unit`: contact rules and request limits, no email sent
- `npm run test:e2e`: the whole site in Chromium, Firefox and WebKit, then a build without the preview flag
- Release and rollback: [portfolio-2/phase-08/release-plan.md](portfolio-2/phase-08/release-plan.md)
