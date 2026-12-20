# Phase 04: case studies

Built 2026-12-19 from the mockups Robert approved (`concepts/case-study/` and `concepts/case-studies-2/`).

## All five pages

- A large title, then the main picture. It starts as a small window and grows to full size with the first scroll (`CaseOpening.tsx`, Robert's request, 2026-12-19). With reduced motion or no JavaScript it is full size from the start.
- My part, next to the short facts. "AI-assisted development" is the last item in "Built with".
- The project's own sections, then the next project as a large link. The content is `sections` in `src/content/projects.ts`; `CaseSections.tsx` has one component for each kind.
- Project screenshots use `Shot.tsx`, which asks for higher quality (90) than other pictures (75).

## Liquid Mirror

- "One booking, start to finish" tells the booking in four steps on real phone screens.
- Desktop: one phone stays in place and shows the current step. Phones, very short windows and no JavaScript: each step has its own picture.
- Weekday / Weekend swaps two real calendar screens.
- Pictures were taken 2026-12-19 from the public site with every form and payment request blocked.

## The other four

| Project | Sections |
|---|---|
| ERA Solutions LMS | Two phones, student and staff, take turns in front. A switch shows a finished lesson still open, or closed |
| Legacy Leaders 7 | A line to drag between the concept and the live site. What I built |
| Dark Horde | The view moves around the real window. The four steps of a release |
| Portfolio 2.0 | Design directions as cards that slide over each other. A line to drag between dark and light |

## Where the pictures came from (2026-12-19)

- Legacy Leaders 7 and Portfolio 2.0: photographed again at 2.5 times the detail, phones at 3 times. Every form and API request was blocked.
- LMS student and lesson screens: Robert's local copy of the finished-lesson branch, at 2.5 to 3 times the detail. The sample students and projects were in a temporary copy of the local practice database.
- LMS staff review and class screens: still the first pull request screenshots, at 1 time the detail.
- Dark Horde: Robert's screenshots at their full size, with player names painted over.

## Confirmed by Robert

- The ERA Solutions LMS work is part of their job at ERA Solutions (2026-12-19). The case study can say so.

## Open, before release

- Robert checks the new wording: the two headings, the step titles, steps 1 and 2, and the opening hours.
- Robert checks the new wording in the other four: section headings, step titles, the "Show the class", "Still open", "Closed" and "Ask a crafter" sentences, the four release steps, and the descriptions of the design directions.
- Retake the LMS staff review and class screens (`era-lms-phone-queue`, `era-lms-phone-class`) at 3 times the detail. The local staff branch did not stay running on 2026-12-19.
- Dark Horde: the screenshots show 2.1.0 features (problem reports, real item names in the bank), but their title bar and report form still read 2.0.1, because the version number was raised later. Robert confirmed 2.1.0 on 2026-12-19. Optional: retake them in the published version with a larger game window, for the right number and a sharper picture.
- Portfolio 2.0 pictures were retaken on 2026-12-19. Needed again after any later visual change.
- Recheck the Liquid Mirror prices, deposit and opening hours shown in the pictures against the live site.
- A real-phone check.
