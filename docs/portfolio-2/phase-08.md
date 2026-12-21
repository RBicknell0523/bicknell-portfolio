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
