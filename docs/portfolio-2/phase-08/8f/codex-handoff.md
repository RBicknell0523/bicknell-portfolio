# Handoff to Codex: changes since the audited commit

Codex approved `4fbab3b` with conditions (94/100). This asks Codex to verify only what changed after it, so the
approval can cover the final release candidate. Background: [codex-final-audit.md](codex-final-audit.md).

## What to review

- **Range:** `4fbab3b..` the head of `redesign/portfolio-2` (the commit that adds this file)
- **Diff:** `git diff 4fbab3b..redesign/portfolio-2 -- src tests public next.config.js`

## The changes

1. **P2-01 fix** (`6c0a11b`), `src/app/api/contact/route.ts`: exact `application/json` media type, parameters allowed.
   Check: `json-patch+json`, `json.foo`, `text/plain` get 415; `application/json; charset=utf-8` reaches validation.
   Use an empty or invalid body only: never a complete valid payload, which would send a real email.
2. **P3-01 fix** (`3d02cf7`), `src/components/site/BrandMark.tsx`: `useId` ids for each logo copy.
   Check: no repeated ids on any page; header and footer logos look the same as before in both themes; the hover
   shine still crosses the B; no hydration warnings.
3. **Content Robert supplied** (`eb48ffe`, `683c5de`): "Active Secret Clearance" in the identity line
   (`src/content/hero.ts`, shown in the hero and the footer through `IdentityText.tsx`) and a Clearance fact in About;
   five certifications and five courses in `src/content/experience.ts`. Wording is Robert's: check it renders, not
   what it says.
4. **Layout that came with it:** About facts in three columns from 1024 to 1439 px, one row from 1440 px
   (`About.tsx`); identity phrases kept whole when wrapping; `contain: inline-size` on the identity line for phones
   on their side (`site.css`), so the headline sets the left column's width again.
   Check: widths 320, 390, 1024, 1280, 1440; sideways phones 667 × 375, 844 × 390, 932 × 430.
5. **Regression fix** (`39f9424`), `site.css` and `IdentityText.tsx`: with the clearance, the identity line ran into
   the ribbons on desktop and light-theme contrast fell to 2.8:1 (1280, 1440, 2560 wide). It is now capped at 43ch,
   so "Active Secret Clearance" starts a second line; each "·" ends a line; on short laptops (height under 50rem) the
   gaps below it shrink so both buttons stay on the first screen. Check: the 16 "worst contrast" tests, and
   1024 × 600, 1280 × 600.
6. **Résumé** (`dd842b8`, `07c1dd1`): `public/resume.pdf` adds the clearance and the new lists. Two pages.

## Already run by Claude

See section 5 of [codex-final-audit.md](codex-final-audit.md). P2-02 was repeated 40 times in each browser without
a failure, so no code was changed for it.

## Report back

One line per item: verified, or a finding with a concrete failing case marked Must fix or Can wait.
