# Release and rollback plan

Stage 8E, written 2026-12-21; updated after Codex's final audit the same day. **Released 2026-12-21** (see below).
Every step marked *Robert's OK* waits for his explicit approval.

## What a release is

| | |
|---|---|
| Live site | robert-bicknell.com, built by Vercel from `main` |
| Live version now | commit `a215322` (the old site) |
| Release | merge `redesign/portfolio-2` into `main`. Vercel then builds and publishes it |
| Branch flow | this repo has no `development` branch: changes go straight into `main` through a pull request |
| DNS | unchanged |
| Firewall rule | unchanged (contact form rate limit, log only) |

## Before the release

Done:

- Stage 8F checks on `4fbab3b`, and Codex's independent audit of it: 94/100, approved with conditions
  ([8f/codex-final-audit.md](8f/codex-final-audit.md))
- Codex's two fixes and the content changes after the audit, checked by Claude (same record)

Still to do, in this order:

1. **Codex verifies the changes since `4fbab3b`** ([8f/codex-handoff.md](8f/codex-handoff.md)). **Done 2026-12-21:**
   `4fbab3b..7ab18f6` approved with conditions, 94/100, no new blockers
   ([8f/codex-final-audit.md](8f/codex-final-audit.md#7-codexs-delta-review-of-4fbab3b7ab18f6-codex)). If the release
   candidate changes again, Codex reviews the new changes too.
2. **Robert's walkthrough** on the branch's Vercel preview ([checks-for-robert.md](../phase-07/checks-for-robert.md)),
   sections 1 to 5, with nothing found that breaks a page or blocks a visitor.
3. **Robert confirms the facts** in section 7 of the same list, and the screenshot permissions.
4. **Robert checks Vercel** (section 6, names only): `GMAIL_USER` and `GMAIL_APP_PASSWORD` set in Production,
   `ENABLE_DESIGN_PREVIEW` not set, the firewall rule still on Log, the old site's deployment there to roll back to.
**Robert's decision, 2026-12-21:** the Vercel check (4) passed and the real test email arrived. Robert authorized the
launch without doing the device walkthrough (2) and the facts confirmation (3) first. Both move to after launch
(`deferred.md`, "After launch"); a problem they find is fixed with a normal change, or the site is rolled back.

5. Optional: mark the old site with a tag `live-before-redesign` on `a215322`. *Robert's OK* to push the tag.

## Release steps (*Robert's OK*, once, for the whole list)

1. Open a pull request from `redesign/portfolio-2` into `main`. Vercel builds a preview of the exact result.
2. Check that exact preview: homepage, one case study, the 404 page, `/preview` redirects to `/`, `/design-system` is 404.
3. Merge the pull request. Vercel builds production (about 2 minutes).
4. Run the smoke test below on robert-bicknell.com.
5. Change the Portfolio 2.0 case study's status from "In development" to "Online" (a small follow-up change, same route).

## Release record (2026-12-21)

| Step | Result |
|---|---|
| Pull request | [#3](https://github.com/RBicknell0523/bicknell-portfolio/pull/3), `redesign/portfolio-2` into `main` |
| Exact preview | Checked: homepage, case studies, 404 with header, `/preview` to `/`, `/design-system` 404, sitemap with six pages |
| Merge | `08690dc`. Vercel production build succeeded |
| Smoke test | Passed: every page 200, `/preview` 308 to `/`, `/no-such-page` and `/design-system` 404, sitemap lists the homepage and five case studies, résumé 200, security headers and HSTS present, share title and picture are the new ones, empty form shows three errors with focus on Name, Back from a case study returns to Projects |
| Status | Portfolio 2.0 case study changed to "Online" in a follow-up pull request |
| Rollback point | The previous production deployment (`a215322`) in Vercel |

One console message during the smoke test, from a page transition in a background tab: see `deferred.md`, "After launch".

## Smoke test after the release (about 10 minutes)

| Check | Expected |
|---|---|
| robert-bicknell.com | The new homepage, copper opening once, no console errors |
| `/work/era-lms` and the other four | Each case study loads, Back returns to the same place |
| `/preview` | Redirects to `/` |
| `/no-such-page` | The new 404 page, with the header and a way home |
| `/design-system` | 404 |
| `/robots.txt`, `/sitemap.xml` | The sitemap lists the homepage and the five case studies |
| Response headers | Security headers present, HSTS from Vercel |
| Link preview | Pasting the address in a chat shows the new picture and title |
| Contact form | Errors show for an empty form. The real email path was confirmed on the preview on 2026-12-21; no further test email at launch unless Robert asks |
| Firewall | The rule still lists as Log in the Vercel dashboard |

## Rolling back

Choose by how bad it is. Each one needs *Robert's OK*, except that a broken live site may be rolled back first
and reported straight after, if Robert agrees to that in advance.

| Situation | What to do | How long |
|---|---|---|
| The site is broken or blank | Vercel dashboard, the project, Deployments, the previous production deployment (the old site), **Instant Rollback** | Under a minute, no rebuild |
| A smaller problem | Fix it on a branch, pull request, merge | A normal change |
| The redesign must come off for good | Revert the merge commit on `main` with a pull request. Vercel rebuilds the old site | About 5 minutes |

**Notes:**
- After an Instant Rollback, Vercel stops publishing new pushes to `main` automatically until the rollback is undone
  in the dashboard. I believe this is how it works on the Hobby plan too; check it on the dashboard before relying on it.
- I haven't verified how far back Hobby can roll back. The deployment just before the release is the one that matters.
- Links to `/work/...` from search results would show the old site's 404 after a rollback. Acceptable for a short time.
- The pre-Tide branch on GitHub stays until production is verified, then can be deleted (*Robert's OK*).
