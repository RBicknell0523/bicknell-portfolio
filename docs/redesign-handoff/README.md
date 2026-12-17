# Portfolio redesign handoff

**For:** ChatGPT / Codex (or any agent) helping redesign this site
**Written:** 2026-12-17, from commit `bc9d14e` on `main`
**Site:** https://robert-bicknell.com (one-page personal portfolio)
**Repo:** `RBicknell0523/bicknell-portfolio` (GitHub)

This file covers what the site is today, how it is built, what content it holds, and what is broken or leftover. Read it before proposing a redesign. Screenshots of the current design are in [`screenshots/`](screenshots/).

---

## 1. Quick facts

| Item | Value |
|---|---|
| Owner | Robert Bicknell: full-stack developer, 7-year U.S. Army veteran (NCO, medical supervisor) |
| Purpose | Get hired: show skills, background and projects, and collect contact messages |
| Audience | Recruiters and hiring managers. They are short on time and skim. |
| Pages | One page (`/`) with sections Hero → About → Projects → Contact → Footer, plus a 404 |
| Framework | Next.js 16 (App Router, Turbopack dev), React 19, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first config, no `tailwind.config`), shadcn/ui ("default" style, Lucide icons) |
| Motion | Custom WebGL shader hero, "gooey" text morphing, IntersectionObserver scroll reveal, Swiper carousel |
| Backend | One route, `POST /api/contact`, sends the form by email through Nodemailer + Gmail |
| Node | ≥ 20 |
| Run locally | `npm install` then `npm run dev` (port 3000 by default, `-p 3100` if 3000 is busy) |
| Theme | Dark only: the `dark` class is hard-coded on `<html>`. A light palette exists but is never shown. |

---

## 2. Current design at a glance

**Look:** "Mocha Mousse" dark theme. Warm browns and tan. On desktop an animated orange smoke shader with light streaks sits behind every section. On mobile an animated dark gradient replaces it.

**Accent clash to know about:** the tokens are mocha/tan, but the headings and hero CTA use a separate, hard-coded **orange→yellow gradient** (`from-orange-500 to-yellow-500`). The hero name uses a **white→orange→blue→green** gradient. Today the site mixes three colour stories.

| Screenshot | What it shows |
|---|---|
| `desktop-1-hero.png` | Full-screen shader hero. Large logo card top-left, nav pills top-right |
| `desktop-2-about.png` | Sticky header shrinks: logo hides, nav slides to the centre. Photo, bio card, Skills/Certifications toggle |
| `desktop-3-experience.png` | "Experience & Education" divider and two bento cards (Army, ERA Academy) |
| `desktop-4-projects.png` | Projects carousel. The section is pinned while you scroll and scrolling moves the carousel |
| `desktop-5-projects-scrolled.png` | Carousel part-way through |
| `desktop-6-contact.png` | Contact intro, email, phone and socials on the left, form card on the right |
| `desktop-7-footer.png` | Footer: logo, anchor links, social icons |
| `mobile-1..4-*.png` | 390 px wide. Shows the overlapping-heading bug (see §7) |

(The round "N" badge bottom-left in the screenshots is the Next.js dev indicator. It is not part of the design.)

---

## 3. File map (only what is live)

```
src/
  app/
    (site)/layout.tsx          Root layout: fonts, skip link, Header, <main>, Footer, ScrollReveal, ScrollToTop
    (site)/page.tsx            Home page + all SEO metadata (title, OG, Twitter). Hero copy lives here
    (site)/opengraph-image.tsx Generated 1200×630 OG image (edge runtime, mocha gradient)
    (site)/error/page.tsx      Copy of the 404 page (not a real Next error boundary)
    not-found.tsx              404 page
    api/contact/route.ts       Contact form → Gmail (env: GMAIL_USER, GMAIL_APP_PASSWORD)
    sitemap.js                 Single URL; base from SITE_URL env
    icon.png                   Favicon AND the logo used in header/footer ("RB / Robert Bicknell Development")
  components/
    Header/index.tsx + menuData.ts   Separate mobile bar and desktop header; anchor links About/Projects/Contact
    Footer/index.tsx
    Portfolio/About/index.tsx        Photo, socials, resume download, bio, Skills/Certs tabs, Experience bento
    Portfolio/Projects/index.tsx     Scroll-pinned Swiper carousel (lg: 500vh wrapper)
    Portfolio/Projects/projectsData.ts  Project list (data only)
    Portfolio/Contact/index.tsx      Contact info + form with idle/sending/success/error states
    ScrollReveal/index.tsx           Adds .in-view to [data-animate] elements on intersect
    ScrollToTop/index.tsx            Floating "back to top" button after 300px
    ui/animated-shader-hero.tsx      Hero + WebGL2 shader (desktop ≥768px only, ~30fps cap)
    ui/gooey-text-morphing.tsx       Blur/threshold morph between words (desktop headings)
    ui/mobile-text-cycler.tsx        Cross-fade word cycler (mobile headings)
    ui/bento-grid.tsx                Card grid used for Experience & Education
    ui/{badge,button,card,input,label,textarea}.tsx   shadcn primitives in use
  styles/tailwind.css          All tokens, @theme, custom utilities, keyframes
public/
  images/about/avatar.png      Headshot (also current OG/Twitter image in metadata)
  resume.pdf                   Downloaded as Robert_Bicknell_Resume.pdf
docs/superpowers/specs/2026-05-13-portfolio-sections-design.md   Original section spec (partly outdated)
```

---

## 4. Design system as built

### 4.1 Colour tokens (`src/styles/tailwind.css`, shadcn variable names)

Only the `.dark` set is ever shown:

| Token | Dark (live) | Light (unused) |
|---|---|---|
| `--background` | `#1c1008` | `#f5ede0` |
| `--foreground` | `#f0dec8` | `#2d1810` |
| `--card` / `--popover` | `#2a1810` | `#fdfaf6` |
| `--primary` | `#c4967a` | `#9b6b4f` |
| `--primary-foreground` | `#1c1008` | `#fdf8f4` |
| `--secondary` / `--muted` / `--accent` / `--border` / `--input` | `#3d2314` | various tans |
| `--secondary-foreground` | `#d4b090` | `#5c3620` |
| `--muted-foreground` | `#9b6b4f` | `#7b4f35` |
| `--accent-foreground` | `#e2c9a8` | `#3d2314` |
| `--ring` | `#c4967a` | `#9b6b4f` |
| `--destructive` | `#b54a3c` | `#c0392b` |
| `--radius` | `0.5rem` | same |

**Hard-coded colours outside the tokens (drift to clean up):**
- `#a08878`: footer and contact link text
- `#c4967a`: Swiper pagination (`--swiper-theme-color`)
- Tailwind `orange-500`, `yellow-500`, `orange-100`, `orange-300`: hero, section headings, CTAs
- Hero name gradient: `white → #fb923c → #3b82f6 → #22c55e`
- Mobile hero background: `#090909, #1a0800, #000d1a, #0d0018, #150a00`
- Template leftovers in `@theme`: `purple-*`, `pink-*`, `dark-*` palettes and many gradient utilities (`pricing-*`, `features-*`, `hero-*`, `box-hover`, `blog-details`, and more). **None are used by the portfolio.**

### 4.2 Typography

| Role | Font | How it is loaded |
|---|---|---|
| Body + headings | **Plus Jakarta Sans** | `next/font`, applied as the `<html>` class |
| `--font-sans` var | DM Sans | Loaded but effectively unused (`@theme` resets `--font-*`) |
| `--font-mono` var | IBM Plex Mono 400/500 | Loaded, not visibly used |
| `--font-serif` | Lora | Declared in tokens, **never loaded** |

Scale in use: hero greeting `text-2xl → lg:text-6xl`, hero name `text-4xl → lg:text-8xl`, section headings `text-3xl sm:text-4xl font-extrabold`, body `text-sm`/`text-base`, small uppercase labels `text-xs tracking-widest`. Custom `text-heading-1..6` utilities exist but are unused.

### 4.3 Layout

- Content width: `max-w-[1170px]`, side padding `px-4 sm:px-8 xl:px-0`. This is repeated inline in every section; there is no shared wrapper.
- Custom breakpoints: `xsm 375`, `lsm 425`, `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`, `3xl 2000`.
- The desktop/mobile split happens at **`lg` (1024)** for header and projects pinning, and at **`md` (768)** for the shader and gooey text.
- `scroll-padding-top`: 64px mobile, 96px desktop (for anchor jumps under the fixed header).

### 4.4 Recurring patterns

| Pattern | Definition |
|---|---|
| `glass-card` | `rounded-xl border border-border/60 bg-card/80 backdrop-blur-sm` (bio, intro blurbs, project cards) |
| Section heading | Gooey morph between 3–4 words on desktop, cross-fade cycler on mobile, orange→yellow gradient text |
| Outline pill button | `rounded-md border border-border/50 px-3 py-2 hover:border-primary hover:bg-primary/10 hover:text-primary` (nav, tabs) |
| Badge | shadcn `secondary` (skills, project tags) |
| Divider | `h-px` gradient `from-transparent via-primary/30 to-transparent`, optionally with a centred uppercase label |
| Hover lift | `hover:-translate-y-1` + dark shadow on cards |

### 4.5 Motion inventory

| Effect | Where | Notes |
|---|---|---|
| WebGL smoke + light streaks | Fixed behind the whole page, desktop ≥768 | Shader by Matthias Hurrle (@atzedent), credited in source. ~30fps cap, half DPR |
| Animated gradient | Fixed background, mobile | 15s loop |
| Fade-in-up stagger | Hero text and buttons | 100–800ms delays |
| Gooey text morph | Hero subtitle + section headings (desktop) | 1s morph, 2.5s pause |
| Cross-fade cycler | Same text on mobile | 3.5s interval, `aria-live="polite"` |
| Scroll reveal | `[data-animate]` sections (About, Contact) | 0.7s ease-out translateY 28px |
| Sticky header morph | Desktop | Logo collapses, nav slides right→centre past 50px |
| Scroll-driven carousel | Projects, desktop | 500vh wrapper. Scroll progress drives `swiper.setProgress` |
| Card hover | Projects | Image zoom + "View" overlay |

**No `prefers-reduced-motion` handling anywhere.** Every effect above runs regardless.

---

## 5. Content inventory (keep this when redesigning)

### Hero (`page.tsx`)
- Greeting: "Hi, I'm"
- Name: Robert Bicknell
- Rotating titles: Full Stack Developer · Army Veteran · Problem Solver · Leader
- Subtitle: "Building reliable, accessible, and scalable web applications — mission-focused from day one."
- CTAs: **View My Work** → `#projects`, **Get In Touch** → `#contact`

### About
- Headshot: `public/images/about/avatar.png`
- Links: GitHub (`github.com/RBicknell0523`), LinkedIn, resume download
- Bio: one paragraph of about 90 words (see `About/index.tsx`). It is long; a redesign could split it up.
- **Skills (24):** React, Next.js, Node.js, JavaScript, HTML5, CSS3, Sass/SCSS, Tailwind CSS, Redux, MySQL, Database Design, Data Security & Privacy, MongoDB, Git, GitHub, Responsive Web Design, Database Management, TDD, Error Handling, Web Deployment, Vite, RESTful APIs, TypeScript, Performance Optimization. This is a flat list mixing languages, tools and concepts; it would scan better grouped.
- **Certifications:** HTML/CSS Web Developer ✓, JavaScript Professional ✓, ReactJS Professional Developer ✓, MySQL ✓, Python (in progress). Issued via COITB.
- **Experience:**
  - U.S. Army, 2019–2026, 7 years. NCO · Medical Supervisor · Fort Riley, KS. Bullets: trained 500+ allied personnel; managed $500K+ equipment; led teams under pressure; advised command on preventative medicine.
  - ERA Academy, Feb–Jul 2026, in progress. Full-stack bootcamp (HTML/CSS, JS, React, Node, MySQL, Python).

### Projects (`projectsData.ts`)
Data shape: `{ title, description, tags[], liveUrl, repoUrl, featured, image? }`. `"#"` means no link.

| Project | Tags | Live | Repo | Image |
|---|---|---|---|---|
| Warriors Blood Coffee (collab) | React, JS, Vite, CSS | none | yes | none |
| The Beans Place | JS, CSS, HTML, Vite | none | yes | none |
| Barber Shop Website | JS, CSS, HTML | none | yes | none |
| Salon Site | JS, CSS, HTML | none | yes | none |

**No project has a screenshot or a live URL**, so every card shows a "Preview coming soon" placeholder. The `featured` flag is not used in the UI. This is the weakest part of the site for recruiters.

### Contact
- Intro: open to opportunities, collaborations or a chat.
- Email and phone are shown as `mailto:` / `tel:` links (values in `Contact/index.tsx`).
- Form fields: Name, Email, Message (all required). States: sending (disabled + "Sending…"), success panel with "Send another", inline error.

### SEO
- Title: "Robert Bicknell — Full Stack Developer"
- `metadataBase`: `https://robert-bicknell.com`
- OG/Twitter image points to `avatar.png`, while a separate generated `opengraph-image.tsx` also exists (see §7).

---

## 6. Constraints for the redesign

1. **Stay in this stack:** Next.js App Router + Tailwind v4 + shadcn/ui + TypeScript. Do not add a CSS-in-JS layer (styled-components is installed but unused).
2. **Tokens first.** Put every colour into `tailwind.css` variables. No new hard-coded hex values in components.
3. **Keep content and data separate.** Projects already live in `projectsData.ts`. Do the same for skills, certifications and experience instead of hard-coding them in JSX.
4. **One component per shared surface.** Social icon links (GitHub/LinkedIn SVGs) are copy-pasted four times (About, Contact, Footer, project cards). The section heading block is pasted three times. The container wrapper is repeated in every section. Collapse each into one component and change it everywhere, or nowhere.
5. **Designed for skimmers.** One fact per line, labelled fields, lists rather than comma chains, the most important thing first.
6. **Accessibility:** keep the skip link, `aria-label`s and form labels. Add `prefers-reduced-motion` handling. Keep text contrast at WCAG AA or better over animated backgrounds.
7. **Performance:** the shader runs on a fixed canvas for the whole page. Any new background must pause when off-screen and respect reduced motion.
8. **Verify in a browser** at 390 px and 1440 px before calling anything done (the owner uses `playwright-cli`).
9. **No placeholder or sample data** in real UI. Form placeholders are fine (for example "e.g. Jordan A. Rivera").
10. **Secrets:** `.env.local` holds the Gmail credentials. Never print, commit or copy its values. The only env names needed are `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and optionally `SITE_URL`.

---

## 7. Known issues and leftovers (found 2026-12-17)

| # | Issue | Where | Evidence |
|---|---|---|---|
| 1 | **Mobile rotating headings draw two words on top of each other** ("Problem Solver" over "Full Stack Developer", "About Me" garbled) | `ui/mobile-text-cycler.tsx` | `mobile-1-hero.png`, `mobile-2-about.png`. **Likely cause (not verified):** the gradient + `bg-clip-text text-transparent` classes are on the outer span *and* both inner spans. `background-clip: text` on the parent paints through the glyphs of the hidden (opacity 0) child too. |
| 2 | Hydration mismatch warning on load | `ScrollReveal` adds `in-view` to `[data-animate]` before the dynamically imported sections hydrate | Dev server log: `data-animate … className="in-view"` diff |
| 3 | No reduced-motion support | All motion | Searched the code: no `prefers-reduced-motion` anywhere |
| 4 | Sitemap domain does not match the site | `src/app/sitemap.js` falls back to `robertbicknell.dev`; metadata uses `robert-bicknell.com` | Read in code |
| 5 | Two OG images | `page.tsx` metadata sets `avatar.png`; `opengraph-image.tsx` also generates one. I have not checked which one wins in production. | Read in code |
| 6 | `error/page.tsx` is a copy of the 404 page at route `/error`, not a Next `error.tsx` boundary | `src/app/(site)/error/` | Read in code |
| 7 | Light theme defined but unreachable | `tailwind.css` `:root` | `dark` class is hard-coded |
| 8 | Template leftovers | `package.json` lists next-auth, prisma, sanity, stripe, openai, styled-components, axios, bcrypt, zod, react-hot-toast, react-share, fslightbox-react, gray-matter, remark, prismjs: **0 imports in `src/`** (swiper and nodemailer are used). The Radix packages are imported only by the unused shadcn files. `integrations.config.tsx`, `prisma.config.ts`, the README (about OpenAI) and the root `*.png` files are from the original SaaS template. Unused shadcn files: accordion, avatar, checkbox, form, navigation-menu, separator, sheet, tabs. | Searched `src/` for each import |
| 9 | ~600 lines of unused CSS utilities | `tailwind.css` (pricing, features, blog, purple/pink palettes…) | Read in code |
| 10 | Logo is a raster favicon stretched to 176×128 | Header/Footer use `/icon.png` | `desktop-1-hero.png`. An SVG logo exists at `public/images/logo/logo.svg` but I have not checked whether it is the same mark. |
| 11 | `.claude/settings.local.json` is committed | repo root | `git ls-files`. It should be git-ignored. |
| 12 | Projects have no images or live links | `projectsData.ts` | §5 |
| 13 | The desktop projects section takes 500vh of scrolling for 4 cards | `Projects/index.tsx` | Feels long; worth reconsidering in a redesign |
| 14 | Next/Image `loading` warning in dev | Header logo uses `loading="eager"` with `fill` | Dev log |

---

## 8. Open questions for Robert before designing

- **Direction:** keep the warm mocha + smoke identity and refine it, or start a new visual direction?
- **Accent:** choose one colour story: tan `--primary`, or the orange→yellow gradient (not both).
- **Light mode:** add a toggle, or delete the light tokens?
- **Projects:** can you supply screenshots and live/deployed URLs? Are there newer or stronger projects (Next.js/MERN) to lead with?
- **Pages:** stay single-page, or add project case-study pages (`/projects/[slug]`)?
- **Hero shader:** keep it as the signature element, tone it down, or replace it?
- **Logo:** is there a vector version of the "RB" mark?

---

## 9. Paste-ready brief for ChatGPT / Codex

> You're helping redesign my personal developer portfolio (Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 with CSS-variable tokens in `src/styles/tailwind.css`, shadcn/ui, Lucide icons). It is a one-page site: Hero → About (photo, bio, skills/certs, experience) → Projects (carousel) → Contact (form posting to `/api/contact`) → Footer. The current look is a dark "mocha" palette (bg `#1c1008`, card `#2a1810`, primary `#c4967a`, text `#f0dec8`), Plus Jakarta Sans, a WebGL orange smoke background, and orange→yellow gradient headings. The audience is recruiters who skim. Please keep the stack and the content in `docs/redesign-handoff/README.md` §5. Route every colour through tokens, collapse duplicated pieces (social links, section heading, container) into shared components, add `prefers-reduced-motion` support, and meet WCAG AA contrast. Known bugs to fix along the way are in §7. Before writing code, propose 2–3 design directions with a palette, type pairing and section layout for each, and ask me the open questions in §8.
