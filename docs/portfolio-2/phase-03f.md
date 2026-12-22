# Portfolio 2.0, Phase 03F: contact and footer

**Status:** built on `redesign/portfolio-2`, waiting for Robert's review. Not on the live site.
**See it:** `/preview#contact`, only in builds made with `ENABLE_DESIGN_PREVIEW=1`.

## Design update, 2026-12-19

Built from the mockup Robert approved (`concepts/about-experience-contact/`). The wording is unchanged. Where this differs from the notes below, this is current.

- The hero's copper returns behind the form, and lifts into place as it scrolls in (`src/styles/site.css`).
- The form works as before. Only its frame, button width and message box height changed.

## What was built

| Part | Where |
|---|---|
| Approved wording, links and form labels | `src/content/contact.ts` |
| Section and form | `src/components/site/Contact.tsx`, `ContactForm.tsx` |
| Footer | `src/components/site/SiteFooter.tsx` |
| Limits and messages shared by form and server | `src/lib/contact-rules.ts` (moved out of `contact.ts`; the server behaves as before) |
| Tests | `tests/site/contact.spec.ts`, `tests/unit/contact.spec.ts` |

## How the form behaves

- Errors appear beside each field, say how to fix it, and focus moves to the first one.
- While sending, a second click does nothing.
- If sending fails, everything typed stays in place. After 30 seconds without an answer, it says it couldn't confirm the message was sent.
- Spam protection, first layer: a hidden field that people never see. If it arrives filled in, the server sends no email and returns an error, so a real person is never told a lost message was sent. It stops simple bots that fill in every field, not targeted abuse.
- The button works only once the page's JavaScript is running. The email address is always shown beside the form.

## Results (2026-12-18, Windows)

| Check | Result |
|---|---|
| Full browser matrix, including the spam field | 618 passed, 0 failed, 12 intentional skips |
| Build without the preview flag returns 404 | 3 passed |
| Lint, contrast, types, build | Pass |
| Real email delivery from this form | **Not tested.** Every browser test replaces the email route with a stand-in |
| Lighthouse | Not rerun |

## Open items

| Item | Revisit when |
|---|---|
| Spam protection, second layer (C6): a limit on repeat messages, with a Vercel Firewall rule. The hidden field was approved by Robert on 2026-12-18 | Before release. Needs Robert's approval |
| The current live form doesn't have the hidden field | Release replaces that form |
| One real test message to Robert's inbox | Before release, with Robert's approval |
| Phone number is on the live site but left out here | Robert reviews this section |
| Form labels, messages and the footer are new words, not part of the approved copy | Robert reviews this section |
| Experience section was not on the page yet | Done: 03G |
