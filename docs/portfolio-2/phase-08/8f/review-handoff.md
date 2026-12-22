# Independent review handoff: Portfolio 2.0 release candidate

For a reviewer who has not worked on this branch. It asks for a check, not a rebuild.

## What to review

- **Branch:** `redesign/portfolio-2`, release candidate at the commit that adds this file
- **Compared with:** `main` (the live site, commit `a215322`)
- **What changed:** the whole site is replaced by the redesign at the same addresses. The old site's code is removed. `/preview` addresses redirect (308) to the new ones.
- **Start with:** [architecture.md](../../../architecture.md), then [release-plan.md](../release-plan.md)

## Already checked (Stage 8F, 2026-12-21)

- Types, lint, contrast pairs, `npm audit`: clean
- Full suite in Chromium, Firefox and WebKit: 1,112 passed, 0 failed
- Lighthouse 13.9.0 on all six pages: phone 99 to 100, desktop 100, every target met
- Visual review of seven pages, two themes, two widths
- Details: [phase-08.md, Stage 8F](../../phase-08.md)

## Please check

1. **Release safety.** With `ENABLE_DESIGN_PREVIEW` unset, `/design-system` is a 404 and never indexed; every other page returns 200. Redirects keep old `/preview` links working.
2. **Contact form.** Validation, body size limit and error paths in `src/app/api/contact/route.ts` and `src/lib/contact-rules.ts`. Rate limiting is the Vercel firewall rule (log only for now), not code. Do not send a real message: the tests mock the mail step.
3. **Fallbacks.** With JavaScript off, reduced motion on, or no OffscreenCanvas, every page still reads fully (static glow, no stuck opening layer).
4. **Accessibility.** Keyboard order, focus visibility, the mobile menu, and the motion pause control.
5. **Copy.** Nothing claims more than the case studies show. Employment details, dates and qualifications must not change without Robert's confirmation.
6. **Security headers.** `next.config.js`: the content policy (report-only for now, reasons in the file's comment), opener isolation, and no secrets in client code.

## Out of scope

- Deployment, DNS, Vercel settings, environment variables, the firewall rule: these need Robert's approval (Stage 8G)
- Real devices and screen readers: [Robert's walkthrough](../../phase-07/checks-for-robert.md)

## How to report

One finding per item, each with a concrete failing case (page, steps, what happens, what should happen), marked **Must fix before release** or **Can wait**.
