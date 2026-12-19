# Phase 04: case studies

Built 2026-12-19 from the mockup Robert approved (`concepts/case-study/`).

## All five pages

- A large title, then the main picture. It starts as a small window and grows to full size with the first scroll (`CaseOpening.tsx`, Robert's request, 2026-12-19). With reduced motion or no JavaScript it is full size from the start.
- My part, next to the short facts. "AI-assisted development" is the last item in "Built with".
- The details in two columns, then the next project as a large link.

## Liquid Mirror

- "One booking, start to finish" tells the booking in four steps on real phone screens.
- Desktop: one phone stays in place and shows the current step. Phones, very short windows and no JavaScript: each step has its own picture.
- Weekday / Weekend swaps two real calendar screens.
- Content: `walkthrough` in `src/content/projects.ts`. Any project can have one. Code: `Walkthrough.tsx` and `site.css`.
- Pictures were taken 2026-12-19 from the public site with every form and payment request blocked.

## Confirmed by Robert

- The ERA Solutions LMS work is part of their job at ERA Solutions (2026-12-19). The case study can say so.

## Open, before release

- Robert checks the new wording: the two headings, the step titles, steps 1 and 2, and the opening hours.
- The other four projects have no walkthrough. Decide each one when its case study is refined.
- Larger ERA Solutions LMS screenshots. The current ones are 1040 px wide and look soft on large screens.
- Recheck the Liquid Mirror prices, deposit and opening hours shown in the pictures against the live site.
- A real-phone check.
