# Homepage narrative refinement: Stage A assessment

2026-12-22, by Claude. Request: move About directly below the Hero, ahead of Work. Nothing has been changed yet.

## Baseline

| Item | Value |
|---|---|
| Branch | `main`, clean (only the usual untracked `.claude/` and `AGENTS.md`) |
| Commit | `afa0e15`, the same as `origin/main` and the live site |
| Recovery point | Local branch `main-before-about-move` at `afa0e15`. Not pushed |
| Screenshots | `baseline/home-{desktop,mobile}-{dark,light}.jpg`: full page, 1440 x 900 and 390 x 844, Reduce Motion so every section is settled |

The page has seven sections, not six: Hero, Work (`#projects`), Capabilities, About, Experience, **Development
philosophy** (`#philosophy`), Contact. The philosophy section has no header link. With the relative order kept, the new
order is:

Hero, About, Work, Capabilities, Experience, Development philosophy, Contact

## Where the order lives

| Place | What depends on order | Impact |
|---|---|---|
| `src/content/site.ts`, `sections` | The page renders sections from this list, in its order | **The change itself: move one line** |
| `src/content/site.ts`, `navigation` | Header and footer link order (Work, Capabilities, About, Experience, Contact, Résumé). Separate from `sections` | Decision: reorder to match the page (About first) or keep |
| `SectionMarker.tsx` | Marks the header link for the section being read | None: it watches each linked section on its own |
| Hero "Explore My Work" (`#projects`) | Jumps to Work | Still works; it now skips About |
| About "See my experience" (`#experience`) | Jumps to Experience | Still works; it now skips Work and Capabilities |
| Copper Reveal, Copper Tide, travel transitions | Tied to the hero, the theme and the project pictures | None found |
| Case study Back | Restores the saved scroll position | None: position-based, not order-based |
| CSS | No sibling or order selectors between sections | None found |

## Visual and narrative seams (the real work)

| Seam | Today | After the move |
|---|---|---|
| Hero to About, desktop | Hero to Work | About fills the screen (`lg:min-h-svh`) with its content at the **bottom** and the faded portrait on the left. Straight after the hero that leaves about half a screen of near-empty dark before the heading. Needs the Stage B treatment |
| Hero to About, phone | Hero to Work heading | The portrait (about 74% of the screen) comes straight after the hero's copper ribbons: two large pictures back to back, with the heading after the portrait |
| Hero exit | Ribbons fade and drop as the hero leaves (`hero-leave`) | Unchanged, but now hands over to the portrait's own entrance (`portrait-arrive`) |
| About to Work | Capabilities to About | About's facts strip and "See my experience" link end above the Work heading. Fine as it is |
| Capabilities to Experience | Capabilities to About | Two plain sections in a row. Fine as it is |
| About wording | "I'm Robert Bicknell, a full-stack developer…" | Now read right after the hero's identity line; some overlap with the hero, worth a read once in place |

## Speed

The portrait (`/images/about/avatar.png`, served resized by Next) is lazy-loaded. Today it sits several screens down;
after the move it is within the browser's early-load distance, so it will usually load right after the first screen.
The hero text stays the largest paint. Expect no score change, but measure with Lighthouse after the move.

## Tests that assume the order

None hard-code it. Tests read `sections` and `navigation` from `src/content/site.ts`, so they follow the change. To
re-run after the move: `navigation-hero.spec.ts` (marked section, largest paint and layout shift, headings),
`about.spec.ts` (portrait lazy-loading and placement), `responsive.spec.ts`, `contact.spec.ts` (footer links match
the header), the copper specs, and axe.

## Expected impact

- **Code:** one line in `sections`; optionally the `navigation` order; layout changes only for the Hero to About seam
- **Risk:** low for behaviour, medium for look: the desktop empty band and the two pictures on phones need design work
- **Not touched:** visual direction, wording, functionality, accessibility, speed work

## Waiting on Robert

1. The rest of the brief: the pasted text stops partway through Stage B ("About should expand on")
2. Header and footer link order: match the new page order, or keep

## Robert's answers and what was done (Stage B)

- **Header and footer links:** match the new page order (Robert, 2026-12-22): About, Work, Capabilities, Experience,
  Contact, Résumé
- **The rest of the brief** was not supplied; the visible part of Stage B (an intentional Hero to About transition) was
  followed

Stage B, on branch `content/about-after-hero`:

| Item | Result |
|---|---|
| Section order | `sections` in `src/content/site.ts`: About moved first. Navigation reordered to match |
| Desktop "empty band" | Not real. Measured at 1024 to 2560 px wide: About fills the screen with heading, story and facts; the space seen in the full-page baseline belonged to the end of Capabilities. No layout change |
| Phone seam | The heading already sits on the portrait's lower edge, and the portrait fades in from dark. No layout change |
| Hero exit | With motion on, the drifting copper met the hero's bottom edge in a straight line just above the portrait. A fade in the page colour now rises over that edge while the hero leaves (same scroll timeline, from where the copper starts to drift). Invisible at rest at every size tested (opacity 0), and absent with motion paused or reduced |
| Wording | Unchanged. About's opening line now follows the hero's identity line directly; Robert to read once in place |
| Light-theme portrait | Robert, 2026-12-22: it faded around the edges and close to the paragraphs. In light theme only, the photo is a little brighter and crisper (contrast 1.12, brightness 1.03, was 1.05 and 0.95), the copper tint is lighter (0.3, was 0.55), and on desktop the side fade ends at 86% of the portrait's width (was 98%), leaving 66 to 115 px of clear paper before the text at 1024 to 1920 px. Dark theme unchanged |

Checks: Chromium full suite 498 passed (before the portrait change); after it, About, accessibility and contrast 39
passed, navigation axe and headings 7 passed, Firefox 114 and WebKit 109 passed on the order-sensitive specs.
Lighthouse home (median of 3): phone 99, LCP 1.32 s; desktop 100, LCP 0.35 s; CLS 0 (same as Stage 8F).
Screenshots after the change: `narrative/after/`.

**Light-theme portrait, second pass** (Robert, 2026-12-22, after #9: "still very faded"). The cause was the edge mask,
not the tint: the photo was see-through from 58% of its height down and from 40% of its width across, so in light theme
most of it sat half-dissolved in the paper. Light theme now keeps only narrow edges: desktop full strength to 70% across
(gone by 90%, before the story) and from 6% to 74% down (gone by 86%, before the facts' rule); phones full strength from
6% to 70% down (gone by 92%). The scroll-in wash was checked and clears fully. Worst contrast behind the About heading on
phones: 7.30:1 at 320 px, 10.42:1 at 390 px. Dark theme unchanged.
