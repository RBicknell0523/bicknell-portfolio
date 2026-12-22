# Portfolio 2.0, Phase 03G: experience

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#experience`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## Design update, 2026-12-19

Built from the mockup Robert approved (`concepts/about-experience-contact/`). The wording is unchanged. Where this differs from the notes below, this is current.

- ERA Solutions, the Army and Education are three stops on one copper line, which fills as the page scrolls.
- It uses CSS only. Browsers without scroll animations, and reduced motion, show the finished line.
- **Open:** a real-phone check, before release.

## What was built

| Part | Where |
|---|---|
| Wording, dates and figures | `src/content/experience.ts` |
| Section | `src/components/site/Experience.tsx` |
| Tests | `tests/site/experience.spec.ts` |

- ERA Solutions first, then Army service, then education and certificates.
- The section sits between About and Development philosophy. It isn't in the navigation menu, because the approved menu doesn't list it.
- No total length of Army service is shown, only the months.

## Facts confirmed by Robert, 2026-12-18

| Fact | Value |
|---|---|
| Army service | September 2019 to January 2026 |
| ERA Solutions | Started June 2026, ongoing, as an apprentice in a Department of Labor apprenticeship |
| Teaching so far | 12 classes, over 100 students |
| ERA Academy | All courses completed |

## Results (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix | 627 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Lighthouse | Not rerun |

## Open items

| Item | Revisit when |
|---|---|
| `public/resume.pdf` disagrees with this section: seven years of service, and none of the teaching figures | Before release: the page links to it |
| The live site still says seven years, and that ERA Academy is in progress | Release replaces it |
| Teaching figures keep growing | Before each release |
| "Contractor" was removed from the ERA Solutions title | Robert reviews this section |
| Certificate titles come from the certificates and differ from the approved draft list | Robert reviews this section |
