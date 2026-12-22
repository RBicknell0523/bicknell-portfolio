# Release readiness report

2026-12-21, by Claude, after Codex's final audit. Release candidate: **the commit that adds this file** on
`redesign/portfolio-2` (code as of `39f9424`). Details and evidence: [codex-final-audit.md](codex-final-audit.md).

## 1. Response to each Codex finding

| Finding | Agree | Done |
|---|---|---|
| P2-01 contact content type | Yes, reproduced | Fixed, `6c0a11b`, 8 new tests |
| P2-02 two one-off browser failures | Yes, approach as Codex set it | 80 repeats, none failed. No code change. Added to Robert's checks |
| P3-01 duplicate logo ids | Yes | Fixed, `3d02cf7`, new test across every page |
| P3-02 `/icon.png` 404 | Yes, optional | Left, registered in `deferred.md` with its trigger |

## 2. Corrections and deferrals

- **Corrected:** P2-01, P3-01, and one regression Claude's own full run found after the clearance was added
  (identity line contrast on desktop, `39f9424`)
- **Deferred, with triggers in `deferred.md`:** P3-02; firewall Log to 429 (around 2026-12-28); content policy to
  enforced (a week after launch, if no reports); repeated-message guard per instance; the Firefox Back to top
  intermittent test (also on `4fbab3b`)

## 3. Files changed since the audited commit `4fbab3b`

| Area | Files |
|---|---|
| Contact route | `src/app/api/contact/route.ts`, `tests/api/contact-route.spec.ts` |
| Logo | `src/components/site/BrandMark.tsx`, `tests/design-system/release-routes.spec.ts` |
| Clearance, certifications, layout | `src/content/hero.ts`, `src/content/about.ts`, `src/content/experience.ts`, `src/components/site/IdentityText.tsx` (new), `Hero.tsx`, `SiteFooter.tsx`, `About.tsx`, `src/styles/site.css` |
| Résumé | `public/resume.pdf` |
| Records | `docs/portfolio-2/approved-copy.md`, `deferred.md`, `phase-08.md`, `phase-08/release-plan.md`, `phase-07/checks-for-robert.md`, `phase-08/8f/*` |

## 4. Test results

- Types, lint, 58 contrast pairs: clean
- Final full run on `39f9424`: **1,117 passed, 3 failed, 141 skipped**. Each failure passed alone (5 of 5)
- Production build without the preview switch: passed
- Codex's two one-off failures: 40 repeats each, all passed

## 5. Remaining risks

| Risk | Size | Why acceptable |
|---|---|---|
| Changes after Codex's audit not yet seen by Codex | Medium until verified | Handoff ready; release waits for it |
| Real phones, Safari, screen readers untested by automation | Medium | Robert's walkthrough is a release condition |
| Real email delivery unverified | Low | Same mail setup as the live form; one test email waits for Robert's approval |
| Intermittent Firefox and WebKit test failures | Low | Not reproduced by hand; on the manual checklist |
| Firewall on Log, policy report-only | Low | Accepted for launch; dated follow-ups |

## 6. Decisions for Robert

1. Send Codex the handoff ([codex-handoff.md](codex-handoff.md)) for the changes since `4fbab3b`
2. Do the walkthrough and Vercel checks, and confirm the facts ([checklist](../../phase-07/checks-for-robert.md))
3. Whether to send the one real test email
4. Push these local commits (needed so the Vercel preview shows them)
5. Authorize the release

## 7. Manual checks, short form

Full list: [checks-for-robert.md](../../phase-07/checks-for-robert.md).

- iPhone and Android: opening and skipping it, touch scrolling, Capabilities, menu, both orientations, page
  transition, rapid theme changes, Pause motion, Reduce Motion, Back to the same place, form keyboard order
- Desktop Firefox and Safari: copper stable for 2 minutes, pause and resume, theme change during a transition,
  Back and Forward, theme kept, Back to top, nothing stuck
- Screen reader: skip link, headings, menu, motion and theme controls, form labels and errors
- Vercel, names only: both Gmail variables set, `ENABLE_DESIGN_PREVIEW` not set, firewall on Log, old deployment there
- Facts: classes and students, LMS review status, Dark Horde version, Legacy Leaders name, Liquid Mirror deposit,
  screenshot permissions, LinkedIn link, résumé

## 8. Release sequence

From [release-plan.md](../release-plan.md), every step with Robert's OK:

1. Codex verifies the changes since `4fbab3b`
2. Robert's walkthrough, facts and Vercel checks pass
3. Pull request `redesign/portfolio-2` into `main`; check the exact Vercel preview of the merge
4. Merge; Vercel builds production (about 2 minutes)
5. Smoke test on robert-bicknell.com (about 10 minutes)
6. Portfolio 2.0 status from "In development" to "Online", as a small follow-up change

## 9. Rollback

- **Site broken or blank:** Vercel, Deployments, the previous production deployment (the old site), Instant Rollback.
  Under a minute, no rebuild
- **Smaller problem:** fix on a branch, pull request, merge
- **Redesign off for good:** revert the merge commit on `main` through a pull request; Vercel rebuilds the old site
- Details and caveats: [release-plan.md](../release-plan.md#rolling-back)

## 10. Recommendation

**Ready to release once the conditions in section 8 are met.** Nothing open blocks a visitor. The one thing that
must not be skipped is Codex's check of the changes since `4fbab3b`: Codex's approval doesn't automatically carry
over to code it hasn't seen.
