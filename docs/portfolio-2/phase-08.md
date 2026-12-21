# Phase 08: production readiness and release

**Started:** 2026-12-21, from commit `ad4d16f`. **Status:** Stages 8A and 8B done. The design is frozen. Nothing is merged or deployed.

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

## Known for Stage 8E

| Item | Note |
|---|---|
| Copper startup recovery | The 10-second limit ends when the worker says it is alive, not when it has drawn. A worker that stalls after that leaves only the glow |
