# Portfolio 2.0 — Creative Direction & Redesign Specification

**Owner:** Robert Bicknell  
**Repository:** `RBicknell0523/bicknell-portfolio`  
**Production:** https://robert-bicknell.com  
**Baseline reference:** December 17, 2026 handoff, commit `bc9d14e`  
**Status:** Creative direction approved; detailed concepts and implementation pending  
**Audience:** Claude Code (implementation), Codex (independent review), Robert (approval)

## 1. Purpose and authority

Redesign the portfolio into a premium, cinematic, technically sophisticated personal website that demonstrates the owner's ability to combine thoughtful design, software engineering, and reliable delivery. The primary audience is recruiters and hiring managers; prospective clients and technical collaborators are secondary audiences.

The portfolio itself should be a credible engineering work sample, not an assembly of trendy components or a résumé with decorative effects. Visitors should immediately understand who Robert is, what he develops, where to inspect his work, and how to contact him.

This specification supplements the existing `docs/redesign-handoff/README.md`. Preserve its verified factual content and technical constraints. If repository evidence conflicts with that handoff, document the discrepancy rather than silently choosing a version. The approved decisions below are binding; proposed implementation details may be refined during concept exploration with explicit rationale. This document does not authorize production implementation before the applicable approval gate.

### 1.1 Owner-approved decisions

| Dimension | Decision |
|---|---|
| Visual identity | Obsidian & Copper |
| Motion | Cinematic and experimental |
| Theme | Dark and light modes |
| Architecture | Single-page homepage with dedicated project case studies |

### 1.2 Creative principles

- Content first: engineering evidence remains accessible without waiting for effects.
- Cinematic: coordinated sequences, depth, expressive transitions, and distinctive procedural graphics.
- Editorial: strong typography, asymmetrical compositions, deliberate negative space.
- Architectural: disciplined grids, consistent tokens, reusable surfaces.
- Human: genuine photography, accurate personal narrative, real project evidence.
- Accessible and performant: experimental effects progressively enhance a functional baseline.
- Original: adapt existing assets into a coherent identity rather than importing their default aesthetics.

Avoid generic AI-site aesthetics, excessive glassmorphism, neon gradients, terminal gimmicks, repetitive card grids, unnecessary badges, forced loading sequences, scroll hijacking, and interactions that obscure content. Military leadership should inform the character and narrative, not turn the site into a military-themed design.

## 2. Brand and design system

### 2.1 Positioning

Primary identity: full-stack developer. Supporting identity: creative technologist, problem solver, experienced team leader. Personality: precision, discipline, creativity, confidence, reliability, curiosity.

Creative thesis: **Precision in engineering. Intention in design.**

### 2.2 Semantic color tokens (proposed)

| Role | Dark | Light |
|---|---|---|
| Background | `#101115` | `#F5F2ED` |
| Surface | `#1C1E23` | `#FFFFFF` |
| Elevated surface | `#272A30` | `#EAE5DE` |
| Foreground | `#F1EDE6` | `#1D1E22` |
| Muted foreground | `#A5A5AA` | `#62605D` |
| Primary | `#C78B65` | `#925332` |
| Primary hover | `#DBA580` | `#783F25` |
| Primary foreground | `#101115` | `#FFFFFF` |
| Decorative border | `#303239` | `#DED8CF` |
| Focus ring | `#DBA580` | `#925332` |

Define additional semantic tokens for functional control borders, disabled states, success, warning, error, selection, overlays, and graphics as needed. Decorative borders are not automatically adequate for interactive control contrast. Validate all actual text/control combinations and dynamic backgrounds against WCAG 2.2 AA, including light mode. Copper is an accent, not a blanket treatment for text. Remove unrelated orange/yellow and multicolor gradients. Put colors in `src/styles/tailwind.css` semantic variables; pass theme-derived values to graphics rather than hard-coding independent component palettes.

Dark mode is the primary art direction: near-black obsidian, graphite surfaces, ivory text, copper highlights. Light mode is a separately art-directed warm-paper experience with ink typography and darker copper. Do not merely invert the dark shader or reuse low-contrast accent colors. Support system preference, persisted explicit selection, accessible theme controls, correct initial rendering without a theme flash, and coordinated graphics/browser theme-color where appropriate.

### 2.3 Typography (proposed)

- Display: Space Grotesk, weights 500–700.
- Body and interface: Inter, weights 400–600.
- Technical metadata: IBM Plex Mono, weights 400–500.
- Use `next/font`, minimal necessary weights, fallbacks and fluid `clamp()` scales. Evaluate actual font fit before locking.

| Role | Desktop | Mobile |
|---|---:|---:|
| Hero | 80–112px | 40–56px |
| Section title | 48–72px | 32–44px |
| Project title | 32–44px | 24–32px |
| Body | 16–18px | 16px |
| Metadata | 11–13px | 11–13px |

Use editorial line breaks, comfortable reading widths, and stable line boxes during animated text changes. Avoid all-uppercase long passages.

### 2.4 Layout and imagery

Starting layout: 1440px maximum content width, 12-column desktop / 8-column tablet / 4-column mobile grid, 120–160px desktop and 64–96px mobile section spacing, modest 6–12px radii. Use responsive gutters, a shared container, and independent full-bleed sections. Define a spacing scale rather than scattered arbitrary values. Tune proportions in prototypes.

Imagery: real project screenshots, actual product interfaces, meaningful architecture diagrams, and authentic portrait photography. Copper procedural graphics are a signature, not a replacement for project media. Use fine grid lines and technical labels sparingly. Avoid generic stock images and invented project mockups in production.

## 3. Information architecture

Homepage `/`: Hero → Selected Work → Engineering Capabilities → About → Experience & Education → Development Approach → Contact → Footer.

Supporting routes: `/projects/[slug]`, `/resume.pdf`, custom 404. Keep existing About/Projects/Contact anchors functional (or provide compatible aliases). Case studies must support deep links, browser history, normal links, keyboard navigation and opening new tabs.

## 4. Homepage specification

### 4.1 Navigation and branding

- Proposed RB monogram: inspect existing SVG, verify ownership and suitability; refine or replace only with approval. Do not stretch the raster favicon.
- Brand mark entrance coordinated with hero. Transparent/minimal header at top, compact floating surface on scroll without layout shifts or loss of controls.
- Navigation: Work, About, Contact, résumé, accessible theme switch. Active section indicator where useful.
- Mobile menu: accessible disclosure or dialog as appropriate, Escape support, logical focus management, no inaccessible hover-only interactions.
- Case-study navigation must work from non-home routes. Preserve skip link and meaningful landmarks.

### 4.2 Cinematic hero

Composition: oversized editorial headline, identity label, supporting copy, clear CTAs on one side; expressive procedural copper visual occupying the other side or a controlled background region. Approx. 90–100% viewport height on capable desktop layouts; content determines height on small screens. Never trap scrolling.

Proposed copy (subject to owner approval):

> ROBERT BICKNELL — FULL-STACK DEVELOPER
>
> Engineering digital experiences with purpose.
>
> I design and develop modern web applications that bring together thoughtful interfaces, maintainable architecture, and meaningful functionality.
>
> Explore My Work · Download Résumé

Optional hero keyword sequence: purpose, precision, creativity, intention. Keep a stable accessible headline and reserved text dimensions. Only the hero should continuously rotate keywords; other section headings may reveal once. Provide appropriate pause/stop and reduced-motion behavior. Do not repeatedly announce changes to assistive technology.

Signature visual: investigate evolving the current WebGL2 shader into sculptural flowing copper material, illuminated contours, or atmospheric ribbons. Dark mode uses deep obsidian and controlled highlights; light mode uses warm-paper-compatible material and lighting. Place the visual focal point away from text. Explore subtle pointer response, scroll progression and theme changes. Keep the canvas hero-local, not permanently behind all content. Provide static fallback for unsupported WebGL, context loss, constrained devices and reduced motion. Preserve attribution/license obligations.

### 4.3 Selected Work

Place work immediately after the hero. Replace the 500vh pinned Swiper carousel with freely scrollable editorial project showcases: one flagship with large media and two or more subordinate projects as justified by verified content. Use asymmetry and varied scale, not identical cards. On mobile, use a natural stacked sequence.

Each featured entry: title, category, concise problem/solution summary, individual role, selected technologies, real screenshot, case-study link, optional verified live/repository links. Use actual images with alt text and intrinsic dimensions. Cinematic masks, restrained parallax and hover/focus treatments are progressive enhancements.

Candidate projects (NOT approved publication content):

| Candidate | Potential evidence | Verification needed |
|---|---|---|
| Dark Horde | Lua application functionality, release management, CI/CD | Current status, actual contributions, release and pipeline evidence |
| Legacy Leaders 7 | Client UI/UX, responsive engineering, stakeholder collaboration | Client permission, public assets, exact scope/status |
| Portfolio 2.0 | Next.js, design system, themes, graphics, accessibility | Actual implementation and measured results after completion |
| Warriors Blood Coffee | Collaborative React development | Individual contributions, attribution, screenshot and links |

Current introductory projects (The Beans Place, Barber Shop Website, Salon Site) may be retained in a secondary archive if useful. No placeholder cards, fabricated projects or invented metrics in production. Omit unavailable links instead of using `#`.

### 4.4 Engineering capabilities

Adapt the existing bento component selectively to communicate capabilities rather than 24 equal-weight skill badges.

- Frontend: React, Next.js, TypeScript, Tailwind CSS, responsive component architecture.
- Backend/data: Node.js, REST APIs, MySQL, MongoDB, database design.
- UI/UX and systems: design tokens, reusable interfaces, accessibility.
- Development/delivery: Git/GitHub, testing, performance and deployment.

These categories are proposed; distinguish actively used technologies from coursework and learning. Small original diagrams or micro-demos may illustrate request/response flows, component architecture or tokens; they must remain lightweight and readable in static form. Avoid unverified proficiency ratings and percentage bars.

### 4.5 About

Use a real portrait with an editorial, warm-neutral or monochrome treatment. Pair it with short paragraphs and a restrained human narrative. Proposed copy:

> Before pursuing software development, I spent seven years in the United States Army, serving as a noncommissioned officer and medical supervisor.
>
> That experience shaped how I approach complex problems: understand the objective, communicate clearly, take ownership, and follow through.
>
> Today, I bring those same principles into software engineering. I'm interested in building applications that balance thoughtful design with practical functionality, and in continually improving how I design, develop, and deliver software.

Keep GitHub, LinkedIn and résumé links available through shared components. Verify all final copy with Robert.

### 4.6 Experience and education

Use a concise timeline and selective quantitative highlights from the existing handoff: seven years of Army service (2019–2026), 500+ allied personnel trained, $500K+ equipment managed. Preserve accurate role, scope and wording; do not convert these into software engineering metrics. Army role: NCO / medical supervisor, Fort Riley, KS.

ERA Academy is listed as Feb–Jul 2026 and in progress in the handoff; confirm actual completion. Verify COITB HTML/CSS, JavaScript, ReactJS and MySQL credentials and Python status. Do not silently infer completion or omit relevant verified credentials. Keep source content separate from presentation.

### 4.7 Development approach

Proposed narrative stages: Discover → Design → Engineer → Validate → Deliver. Describe actual practices and use real examples where available. An animated copper path may connect stages as the section enters view. Keep all text and meaning available without animation. Avoid implying a formal process was followed for every project if unsupported.

### 4.8 Contact and footer

Proposed heading: “Let's build something meaningful.” Support development opportunities, collaborations and professional conversations. Confirm actual availability before displaying status messaging.

Retain direct email/phone and social links as approved by owner, résumé access, and existing Name/Email/Message form. Preserve idle/sending/success/error states; add appropriate validation, accessible status feedback, abuse safeguards and safe server errors. Keep `POST /api/contact` and existing Gmail/Nodemailer integration unless a separately approved change is required. Footer: minimal links, copyright, optional expressive monogram/wordmark and no redundant full biography.

## 5. Motion design system

Cinematic means coordinated and expressive, not constant. Use four levels: signature (hero/route transitions), section (masked headings/images/diagrams), component (navigation/theme/card state), and micro (focus/buttons/form feedback). Prioritize signature moments, keep reading surfaces calm.

### 5.1 Entrance choreography (proposed)

| Element | Start | Duration |
|---|---:|---:|
| Brand mark | 0ms | 550ms |
| Procedural background | 50ms | 1350ms |
| Identity label | 220ms | 500ms |
| Headline | 340ms | 850ms |
| Supporting copy | 700ms | 500ms |
| CTAs | 850ms | 500ms |

Settle within roughly 1.5 seconds; no artificial loading screen. Content and navigation must be available immediately; no waiting to interact. Do not replay the full entrance on each return from a case study.

### 5.2 Interaction timings (starting points)

| Behavior | Treatment | Duration |
|---|---|---:|
| Button hover/focus | Accent/border and subtle directional movement | 150–220ms |
| Navigation | Surface and size transition | 300–450ms |
| Section headings | One-time masked line reveal | 500–750ms |
| Hero keyword | Clipped vertical transition or refined morph | 500–700ms |
| Project images | Geometric mask and scale settlement | 650–1000ms |
| Theme | Coordinated color and graphic change | 250–400ms |
| Case-study navigation | Optional shared-image or page transition | 400–650ms |
| Hero background | Conditional procedural movement | Ambient |

Define shared duration and easing tokens; test ease-out for arrivals and ease-in-out for state changes. Prefer transform/opacity animation where suitable. Avoid layout-thrashing per-frame reads/writes and overuse of blur/filter. No decorative motion should compromise reading or controls.

### 5.3 Implementation strategy

Use CSS for simple states, entrance and masks; evaluate Motion for React only where it materially improves coordination, presence or layout. Retain WebGL2 if feasible. Use IntersectionObserver for visibility and native scroll/CSS scroll-driven effects where supported. View Transitions may be explored as progressive enhancement, not a routing dependency. Verify exact Next/React versions and browser compatibility. Do not add multiple overlapping animation frameworks or smooth-scroll libraries. GSAP, Three.js and React Three Fiber are not approved dependencies without demonstrated need.

Suspend rendering when canvas is offscreen, page hidden, or motion disabled. Clean up observers, event handlers, RAF loops and WebGL resources on unmount. Limit DPR/frame rates according to actual device performance. Avoid blocking critical content or importing heavyweight graphics into all routes. Handle context loss and failed initialization gracefully.

### 5.4 Accessibility and fallback behavior

- Respect `prefers-reduced-motion` from initial render and on changes; provide meaningful static alternatives and no required parallax/scroll effects. Consider an explicit motion preference if useful.
- Give users appropriate pause/stop controls for automatically changing or moving content where required; no rapid flashing.
- Use stable accessible text for rotating decorative words; hide only duplicate visual copies from assistive technology. No repeated live announcements of decorative text.
- Prevent text overlap, clipping, reflow and focus movement during transitions. Default content must remain visible if JS or animation fails.
- Maintain native scroll, keyboard access, touch behavior, browser history and deep linking. Never replace the cursor or force scroll progress to unlock content.
- Design a specific mobile visual treatment with reduced rendering cost rather than scaling down a desktop canvas.

## 6. Project case-study architecture

Use `/projects/[slug]` with a shared server-rendered template and structured data. Generate known static params where appropriate and route unknown slugs to not-found. Each published project receives unique metadata, canonical URL and appropriate sharing image; include published case studies in sitemap.

### 6.1 Content structure

1. Project title, summary, genuine hero media.
2. Metadata: role, date, category, technologies, project status, available links.
3. Problem and objectives.
4. Solution and scope.
5. Technical architecture: components, data flow, integrations, decisions.
6. Challenges and tradeoffs, individual contributions.
7. Visual showcase: real desktop/mobile screenshots and product details.
8. Verified results, limitations, lessons and future work.
9. Next project / home / repository / live demo navigation as applicable.

Vary depth by project scope. Include collaboration attribution and distinguish individual work from team output. Never imply measured outcomes without evidence or disclose private client material. Omit absent fields from UI; do not show placeholders or empty sections.

### 6.2 Proposed TypeScript content model

```ts
export type ProjectStatus = 'completed' | 'in-development' | 'maintained' | 'archived';

export interface ProjectMedia {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: string;
  role: string;
  year: number;
  status: ProjectStatus;
  featured: boolean;
  displayOrder: number;
  technologies: string[];
  coverImage: ProjectMedia;
  gallery?: ProjectMedia[];
  links?: { live?: string; repository?: string };
  caseStudy: {
    overview: string;
    objectives: string[];
    solution: string;
    contributions: string[];
    architecture?: string;
    challenges?: string[];
    decisions?: string[];
    outcomes?: string[];
    lessons?: string[];
  };
  seo?: { title?: string; description?: string; image?: string };
}
```

This is a starting point, not a mandatory final interface. A typed content-block model or MDX may be justified for complex cases. Maintain a single source for homepage and detail pages, explicit publication gating for unfinished entries, unique slugs, and validated media/links. Do not expose draft content unintentionally.

## 7. Existing and external asset strategy

| Existing component | Proposed disposition |
|---|---|
| `ui/animated-shader-hero.tsx` | Retain architecture where useful; transform material, scope canvas, fix lifecycle and fallbacks |
| `ui/gooey-text-morphing.tsx` | Refine selectively for hero; replace if readability/behavior is poor |
| `ui/mobile-text-cycler.tsx` | Repair or replace; no overlapping text |
| `ui/bento-grid.tsx` | Retain and restyle for meaningful capabilities/experience |
| Header | Refactor existing morph concept with stable navigation and theme controls |
| ScrollReveal | Rebuild behavior to avoid pre-hydration DOM mutation and hidden content failures |
| Projects Swiper | Replace scroll-pinned presentation; remove Swiper if unused |
| Glass cards | Consolidate into token-driven surface primitives |
| shadcn primitives | Retain where actually used; restyle consistently |
| Existing logo | Inspect SVG, replace stretched favicon after brand approval |

For 21st.dev and other assets, review source, dependency footprint, license/attribution, keyboard/touch behavior, SSR/hydration, theme compatibility, mobile behavior and reduced motion before integration. Maintain a short asset provenance record. Do not assume all assets come from 21st.dev or share the same license. Adapt all components to the shared tokens and motion language.

## 8. Technical architecture and constraints

Retain the current Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide and existing contact integration, subject to verifying actual installed versions. No CSS-in-JS layer. Do not bundle unrelated framework upgrades into the redesign. Server Components by default; isolate interactive behavior to narrow client boundaries. Do not make the entire homepage a Client Component.

Proposed structure (incremental migration, not mandatory churn):

```text
src/
  app/
    (site)/
      layout.tsx
      page.tsx
      projects/[slug]/page.tsx
    api/contact/route.ts
    not-found.tsx
  components/
    layout/      # Header, footer, shared container
    sections/    # Homepage sections
    projects/    # Project cards and case-study components
    motion/      # Shared motion primitives
    graphics/    # Procedural visual systems
    ui/          # Reusable design-system controls
  content/
    projects.ts
    profile.ts
    experience.ts
    skills.ts
  hooks/
  lib/
  styles/
    tailwind.css
    motion.css
public/
  images/projects/
  images/brand/
  resume.pdf
docs/
```

Consolidate duplicated social links, section heading and container wrappers; extract structured skills, certifications and experience data. Keep semantic theme tokens central; use theme-aware rendering of graphics. Maintain correct root layout and route-group boundaries in the actual repository rather than blindly copying this tree. Preserve existing routes and functionality where applicable.

### 8.1 Known issues from the December 17 handoff

Verify each against the actual branch before repair. The handoff is evidence, not a fresh reproduction in this specification.

- P0: mobile text cycler overlap (suspected parent/child gradient clipping; reproduce and confirm cause).
- P0: ScrollReveal hydration warning (pre-hydration `in-view` mutations); fix root cause rather than suppressing errors.
- P0: reduced-motion support absent.
- P1: 500vh pinned project carousel, missing screenshots/live links, unused featured flag.
- P1: conflicting hard-coded colors, duplicated layout/heading/social patterns, inaccessible light theme.
- P1: raster favicon used as enlarged logo; inspect existing SVG and Next/Image warning.
- P2: sitemap fallback `robertbicknell.dev` disagrees with `robert-bicknell.com`; unify canonical configuration.
- P2: competing metadata image and generated OG image; verify actual emitted tags and choose a deliberate strategy.
- P2: `/error` is a normal page, not Next error boundary; correct error handling as needed.
- P2: unused SaaS-template dependencies, CSS, shadcn primitives, assets and config; audit usage, scripts and transitive needs before removal.
- P2: tracked `.claude/settings.local.json`; inspect safely, ignore local settings and remove from tracking if appropriate. If any secrets were ever committed, flag and rotate rather than assuming untracking removes history.

### 8.2 Contact, security and reliability

Keep Gmail/Nodemailer integration and environment contract (`GMAIL_USER`, `GMAIL_APP_PASSWORD`, optional `SITE_URL`). Never print, copy or commit credential values. Audit server-side field and size validation, rate limiting/abuse mitigation suitable for actual deployment, safe error responses, email header injection prevention, and accessible feedback. Avoid logging message bodies or sensitive data unnecessarily. Test submission success/failure using mocks or an authorized test inbox, not unsolicited production mail.

## 9. Validation and release requirements

### Performance objectives (not current measured results)

- Core Web Vitals field targets at 75th percentile: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
- Lighthouse goals: performance 90+, accessibility 100 target, best practices 95+, SEO 100 target. Report lab environment, device profile and repeated runs. Lab results are not field INP or proof of WCAG conformance.
- Measure baseline and redesign; investigate regressions in JS size, image loading, main-thread blocking, GPU usage and layout stability. Avoid hero content gated on animation or canvas.

### Browser and accessibility matrix

Test at 320, 390, 768, 1024, 1440 and representative ultrawide widths, both themes; Chromium, Firefox and WebKit, physical mobile devices when available. Test reduced motion, keyboard-only, screen reader spot checks, zoom/reflow, touch, focus indicators, color contrast, no/failed WebGL, slow network, theme persistence and initial paint. Capture 390px and 1440px screenshots per handoff, using the existing Playwright workflow where available. Validate homepage, all published case studies, 404, form states and navigation. Test valid/invalid slugs, direct navigation, browser back/forward and external links.

Run production build, typecheck, lint and existing automated tests; add focused regressions for theme, navigation, projects, motion behavior and contact validation as justified. Do not report checks as passed unless actually executed. Distinguish unavailable checks and blockers. Verify actual deployment preview, canonical URL, sitemap, metadata and contact configuration before release.

## 10. Gated implementation roadmap

| Phase | Scope | Exit gate |
|---|---|---|
| 00 | Baseline repo audit, screenshots, build health, redesign branch | Baseline documented |
| 01 | Three creative compositions, two themes, representative mobile/desktop and motion studies | Owner approves concept |
| 02 | Semantic tokens, typography, shared layout, theme and motion foundation | Design system approved |
| 03 | Homepage implementation, section-by-section review, genuine content | Homepage approved |
| 04 | Verified project assets/data, case-study routes and metadata | Case studies approved |
| 05 | Cinematic graphics, transitions, motion refinement and fallbacks | Motion approved |
| 06 | Accessibility, performance, security, cleanup, regression and independent audit | Codex review passed or explicit exceptions approved |
| 07 | Deployment preview, release and rollback plan | Owner approves production release |

Claude implements and self-reviews; Codex independently reviews against this specification and evidence, without unrelated design changes. Record scope, changed files, commands/results, screenshots, unresolved issues and handoff notes per phase. Stop at approval gates; no production deployment or broad cleanup during concept exploration.

### 10.1 Immediate Claude task — creative exploration only

Read this specification and the original handoff, confirm actual repository state, and prepare three **distinct compositions within the same approved Obsidian & Copper identity**:

- **A — Cinematic Editorial:** oversized type, asymmetric composition, sophisticated image masks, procedural hero.
- **B — Architectural Engineering:** precise grids, technical graphics, structured content and coordinated interactions.
- **C — Sculptural Minimalism:** expressive metallic visual, negative space, minimal chrome and strong contrast.

For each, demonstrate desktop/mobile hero, dark/light treatment, navigation/branding, typography, selected work, at least one section beyond hero, and motion language. Show genuine available content, or explicitly marked wireframe-only abstractions in isolated concepts; no fake production content. Supply rationale, tradeoffs, feasibility and fallbacks. Evaluate originality, recruiter usability, technical credibility, accessibility, responsive behavior, performance and maintainability; revise weaknesses before presentation. Recommend one concept, explain why, and document unresolved content questions and technical risks.

Deliver: baseline audit; three visual concepts/isolated prototypes; proposed tokens/type; dual-theme demos; motion feasibility; preferred concept/rationale; asset retention plan; open questions/risks. Do not rewrite the production homepage, broadly refactor, alter backend, remove legacy dependencies, or install unnecessary packages. Stop for Robert's approval before Phase 02.

## 11. Definition of done (final release)

- [ ] Obsidian & Copper identity consistent across all routes.
- [ ] Dark and light modes receive equivalent art direction and functional QA.
- [ ] Typography, spacing, colors and motion follow shared tokens.
- [ ] Actual project imagery replaces production placeholders.
- [ ] Distinctive cinematic hero with a functioning static fallback.
- [ ] Consistent motion, reduced-motion alternatives, appropriate pause behavior.
- [ ] No scroll hijacking, blocking animation, overlapping headings or inaccessible content.
- [ ] Professional positioning immediately clear; real project contributions/outcomes verified.
- [ ] Case studies, direct links, browser history and project navigation work.
- [ ] Résumé, education and certifications current and owner-approved.
- [ ] No unexpected console/hydration warnings; successful production build.
- [ ] Verified unused template dependencies/code removed without regressions.
- [ ] Responsive, accessibility and performance validation documented.
- [ ] Contact form, navigation, theme persistence, metadata and sitemap verified.
- [ ] Automated checks pass and independent Codex review completed.
- [ ] Deployment preview and rollback plan approved before production release.

## 12. Open decisions and assumptions

Approved: visual identity, cinematic/experimental motion, dual themes, homepage plus case-study routes. Pending: final composition, palette contrast, typography fit, hero copy, exact logo, headshot treatment, featured projects, project screenshots/live links, client permission, individual project scope/status, résumé/education/certifications, availability messaging, and exact motion dependencies. Do not infer answers. Use owner verification and repository evidence.

The proposed palette, type, content order, copy, motion timing and architecture originate from creative recommendations, not separately approved implementation details. No new local repository build, browser run or performance measurement was performed to prepare this document. Visual concepts and all production claims must be validated in their applicable phase.
