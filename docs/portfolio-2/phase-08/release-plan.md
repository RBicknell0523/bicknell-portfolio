# Release and rollback plan

Stage 8E, written 2026-12-21. **Nothing here has been done.** Every step marked *Robert's OK* waits for his
explicit approval after he has seen the release candidate (Stage 8F).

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

1. Stage 8F finished: checks, cross-browser suite, Lighthouse on a quiet computer, visual review, independent review.
2. Robert's device walkthrough done (`phase-07/checks-for-robert.md`) on the branch's Vercel preview.
3. Production environment variables in Vercel, checked by name only:
   - `GMAIL_USER` and `GMAIL_APP_PASSWORD`: already used by the live contact form, so already there
   - `ENABLE_DESIGN_PREVIEW`: **must not** be set in Production. Without it, only `/design-system` is a 404
4. Mark the old site so it is easy to find again: a tag `live-before-redesign` on `a215322`. *Robert's OK* to push the tag.

## Release steps (*Robert's OK*, once, for the whole list)

1. Open a pull request from `redesign/portfolio-2` into `main`. Vercel builds a preview of the exact result.
2. Check that preview: homepage, one case study, the 404 page, `/preview` redirects to `/`.
3. Merge the pull request. Vercel builds production (about 2 minutes).
4. Run the smoke test below on robert-bicknell.com.
5. Change the Portfolio 2.0 case study's status from "In development" to "Online" (a small follow-up change, same route).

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
| Contact form | Errors show for an empty form. The one real test email, only if Robert approved it |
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
