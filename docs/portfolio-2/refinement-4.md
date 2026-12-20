# Refinement 4: professional wording and fact check

**Date:** 2026-12-19. **Status:** design and content approved in the independent review, 2026-12-20. Not an approval for release. One optional question is left.
**Started from:** the "Phase 4 Final Refinement & Closeout" brief, at commit `4fa5422`.
**Pictures:** [`refinement-4/`](refinement-4/). The case study pictures were retaken on 2026-12-20, with Robert's answers and the Liquid Mirror sentence from Phase 05.

## Summary

- The wording of all five case studies is more precise. No layout, picture or interaction changed.
- Every suggested line was checked against the code first. Six were adjusted because the code says something slightly different.
- The check also found mistakes in our own earlier text: a deposit that "holds the time", "Every kill pays", and "Signed records". All three are corrected.
- The two team projects now say what is the team's work directly under their purpose.

## Robert's confirmation

### 1. Verified against source material

| Project | Claim | Evidence |
|---|---|---|
| Liquid Mirror | The request is recorded before checkout and kept if the payment link fails | Commits `e474d13` and `fb694fa`, `ContactForm.tsx` |
| Liquid Mirror | $15 deposit, the rest in person, Square's hosted checkout | `bookingDeposit.ts`, `app/api/checkout/route.ts` |
| ERA Solutions LMS | Showcase merged, the rest under review | Pull requests, checked 2026-12-19 |
| Legacy Leaders 7 | Who raised the problem, who recommended the fix, under five seconds | Pull request 2 and its review, the timing in the code |
| Dark Horde | Name matching, 17 records on one officer's copy | Pull request 7 |
| Dark Horde | Bounties, shop, author check, release steps | Pull requests 11, 13, 14 and 15, and the code |

### 2. Previously confirmed by Robert

| Project | Claim |
|---|---|
| Liquid Mirror | The site takes real deposits |
| ERA Solutions LMS | It is built and run by its own developers for ERA Academy's courses, and holds learning content, assignments and student accounts |
| ERA Solutions LMS | The work is part of Robert's job |
| Legacy Leaders 7 | Permission to show it |
| Dark Horde | Robert made the rules. Version 2.1.0 is published |

### 3. Requires Robert's confirmation

| Project | Claim | Evidence | Confirmation required |
|---|---|---|---|
| Liquid Mirror | "Business website, solo project" | All 57 commits are Robert's | Whether it was built for a client, and who decided on the $15 deposit. Until then the page claims neither |

### Answered by Robert, 2026-12-19

| Project | Answer | Change |
|---|---|---|
| Legacy Leaders 7 | A website for a licensed agent, to explore insurance options, savings plan enhancements and other financial advisory options | New description on the homepage and the case study, and a new purpose. The client site's own content matches it |
| Legacy Leaders 7 | Two developers: Robert and one other | "Client website, two developers", and the credit line |
| ERA Solutions | A full-stack developer who is in an apprenticeship program, not only an apprentice developer | Title is "Full-Stack Developer" in Experience and the LMS page. The apprenticeship stays on its own line |
| Portfolio 2.0 | The description is good | None |

### 4. Cannot currently be verified

| Project | Question | What the page does |
|---|---|---|
| Liquid Mirror | Whether a paid deposit is checked by the business, and how an appointment is confirmed | Says only that the site accepts booking deposits. Never says an appointment is confirmed or a time reserved |
| Dark Horde | Whether the 17 repaired records were also corrected in the live game | Says "in a copy of one officer's stored data" |

## Where the suggested wording was adjusted

| Suggestion | Used instead | Why |
|---|---|---|
| A teammate proposed the single animation | Robert suggested it, a teammate recommended the same and worked out the timing | Robert's pull request said it 12 days before the review |
| Headline "rotated through key messaging" | "changed one word in the headline" | Only one word changed |
| "Automated inquiry management" | "Automated inquiry records" | The form adds a row to a spreadsheet. Nothing manages it |
| LMS "student profiles" | "student accounts" | Robert's own description |
| Concepts "communicate too many capabilities simultaneously" | "showed too much movement at once" | That was Robert's actual reason |
| "deterministic matching rule" | "a matching rule" | Same meaning without the jargon |

## Wording, before and after

Legacy Leaders 7's description, purpose and team size changed again after Robert's answers, listed above.

### Liquid Mirror Auto Spa

| Before | After |
|---|---|
| Detailing prices change with the size of the vehicle, and appointments have to fit the hours the business works. Customers needed to see both before they book. | Detailing prices vary with vehicle size, and appointments have to fit the business's working hours. The site shows customers both before they request a booking. |
| Designed and built the whole site | Designed and developed the complete website |
| Connected Square for real deposits | Integrated Square's hosted checkout for booking deposits |
| Online and taking deposits | Online, accepting booking deposits |
| The calendar only offers times the business works. | The calendar only offers times within working hours. |
| Pay on Square's own page | Pay the deposit through Square |
| The server creates a payment link for the deposit and sends the customer to Square. Card details never pass through the site, and the access key never reaches the browser. | Once the request is sent, the server creates a payment link and the customer moves to Square's hosted checkout. Card details never pass through the site. The screen here is the step just before checkout. |
| A fixed deposit for a changing price | A fixed deposit for variable pricing |
| The rest | Remaining balance |
| The final price can change with the condition of the vehicle, so the site could not charge the full amount up front. | The final price can change with the condition of the vehicle, so the full amount could not be charged in advance. |
| I chose a flat deposit. It holds the time, and the customer pays the rest at the appointment. | I implemented a fixed-deposit approach to accommodate variable service pricing. The remaining balance is paid in person. |
| The booking request is sent before the payment page opens. If that page cannot open, the business still has the request. | The business receives the booking request before checkout begins. If the payment link cannot be created, the request is still recorded. |
| Inquiries in a spreadsheet | Automated inquiry records |
| The contact form adds each inquiry to a Google Sheet. Its address stays on the server. | Each inquiry and booking request is added to the business's Google Sheet. The connection details stay on the server. |
| Tests for the parts that matter | Testing critical user workflows |

### ERA Solutions LMS

| Before | After |
|---|---|
| ERA Academy teaches developer courses. Its students and staff use one website, built and run by ERA Solutions' own developers, for learning content, assignments, student accounts and more. | ERA Solutions' learning management system supports the delivery and administration of ERA Academy's developer courses. It brings learning materials, assignments, student accounts and staff workflows into one platform. My work extends the student experience and the tools staff use to support it. |
| Built the student Showcase, where students share their projects | Implemented the Student Showcase, where students share their projects |
| Built the staff screens for reviewing those projects | Developed the staff screens for reviewing those projects |
| Built the screens for lesson access after a course ends | Developed the screens for lesson access after a course ends |
| Tested my work and sent it to the team for review | Tested and submitted changes through the team's pull request workflow |
| In development. Student Showcase merged, the other two in review | Active development: Student Showcase merged, additional features under review |
| Screens show sample students. The platform, its design system and the original Showcase design are the team's work. | Screens show sample students. |
| One change at a time | Focused feature development |
| Each feature is sent to the team as its own pull request, with notes on what changed and how it was tested. | Each feature is submitted as its own pull request, with notes on what changed and how it was tested. |
| Checked before review | Validation before code review |
| I check each screen on phone and desktop sizes, in light and dark, and with accessibility tests. | I check each screen at phone and desktop sizes, in light and dark themes, and with automated accessibility tests. |

### Legacy Leaders 7

| Before | After |
|---|---|
| Legacy Leaders 7 asks visitors to start with a conversation. The redesign had to introduce the founders, explain what happens after someone books, and work well on a phone. | Legacy Leaders 7 asks visitors to start with a conversation. The redesign introduces the founders, explains what happens after someone books, and adapts to phones and desktops. |
| Built the story, process, footer, photo and video sections | Developed the story, process, footer, photo and video sections |
| Added the heading animations | Implemented the heading animations |
| Fixed accessibility, search engine and speed problems | Resolved accessibility, search engine and performance issues |
| A headline that knows when to stop | Balancing motion with accessibility |
| Never stopped | Continuous loop |
| I made one word in the headline keep changing. Accessibility rules ask for a way to pause movement like that, and it had none. | My original animation changed one word in the headline continuously. This created an accessibility concern because visitors had no way to pause it. |
| I raised it when I sent the change for review. A teammate suggested showing each word once instead of adding a pause button. | I raised the concern in my pull request and suggested stopping after one pass. A teammate recommended the same approach in code review and worked out the timing, which I implemented. |
| The words now play once and stop on "legacy". Visitors who ask for reduced motion see a still headline. | The revised animation finishes in under five seconds and settles on the primary message. Visitors who prefer reduced motion see a static headline. |
| What I built | Implementation highlights |
| The client's own YouTube Shorts sit in one simple row, above a grid of event photos. | The client's own YouTube Shorts appear in a single row, above a grid of event photos. |
| Fixes from testing | Improvements from testing |
| Found by Lighthouse and code review. | Identified through Lighthouse and code review. |

### Dark Horde

| Before | After |
|---|---|
| A guild is a large group of players who share a bank, plan events and reward each other. This guild wanted its own tools in one window, with the same records on every member's computer. | A guild is a large group of players who share a bank, plan events and reward each other. Dark Horde brings those tasks into one window inside the game and shares the records between members. |
| Designed the window and its screens | Designed the interface and its screens |
| Set the rules for bounties, the guild shop and shared records | Defined the rules for bounties, the guild shop and shared records |
| Built the guild, bank, crafting, event and officer tools | Developed the guild, bank, crafting, event and officer tools |
| Set up the automated tests and the release process | Established the automated tests and release process |
| Version 2.1.0, still in development | Version 2.1.0, in active development |
| One player, two names | Resolving inconsistent player identities |
| The game gives the same player two different names. Records didn't match, so members' professions went missing from the crafting screen. | The game identifies the same player by a full name in one place and a first name in another. Some stored profession records could not be matched to the right guild member. |
| A first name is matched to a full name only when one member has it. If two members share it, the addon never guesses. | I introduced a matching rule that resolves a first name only when exactly one member has it. Ambiguous records are left unresolved rather than assigned to the wrong person. |
| Saved records are repaired too. On a copy of one officer's data, 17 records were put right. | The repair process corrected 17 existing records in a copy of one officer's stored data. |
| Rules that keep it fair | Application rules and data integrity |
| I set the rules, and automated tests check them. | I defined these rules, and automated tests check them. |
| Every kill pays. The same member killing the same enemy again within 10 minutes earns nothing extra. | Members earn points for defeating players from guilds the officers target. Defeating the same player again within 10 minutes of a rewarded win earns nothing extra. |
| Members can cancel a request that is still waiting. A denied request never costs points. | Members can cancel a request that is still waiting. Denied and canceled requests do not cost points. |
| Signed records | Record attribution and validation |
| The addon refuses a new record that one officer sends under another officer's name. | When a new officer record arrives, the addon refuses it if the named author is not the sender. Records passed along later do not get this check. |
| The same answer for everyone | Consistent resolution of conflicting records |
| If a shop request gets two different answers, every member's addon settles on the same one. | If a shop request receives two different answers, every member's addon settles on the same one. |
| How a change reaches the guild | Automated release pipeline |
| A change is proposed for review. | Each change is proposed in a pull request. |
| Automated tests run on it. | Automated tests run on every proposal. |
| The download is built and checked the same way every time. | The download is built and checked the same way each time. |
| Each version has a changelog. Members see what changed after they update. | An authorized person starts the release. Members see what changed after they update. |

### Portfolio 2.0

| Before | After |
|---|---|
| Chose the creative direction and wrote the content | Defined the creative direction and refined the portfolio content |
| Built the scroll stories and the copper animation | Developed the scroll stories and the copper animation |
| Tested it in three browsers and for accessibility | Tested across three browser engines and for accessibility |
| How the design got here | From exploration to execution |
| I compared several working prototypes, chose one, then kept refining it. | I compared several working prototypes, selected one, and refined it from there. |
| Less on the screen at once | Simplifying a complex interaction |
| I turned down two designs for the Capabilities section. Each had too much moving at the same time. | Two earlier designs for the Capabilities section showed too much movement at once. I rejected both because they felt too busy. |
| I kept the interactive idea and split it into short scenes. Each one shows a single picture and one kind of work. | I retained the interactive storytelling approach but divided it into focused scenes, so each technical discipline receives its own attention. |
| One button now goes from design to release in four scenes. Each scene fits on the screen, and the scroll sets the pace. | A single button now moves from design to release across four scenes. Each scene fits on the screen, and scrolling sets the pace. |
| Built to be used | Accessibility and usability |

### Homepage

| Before | After |
|---|---|
| Example button: press it for the next step | Interactive demo — select to continue |

The button's accessible name is unchanged: "Book now, go to the next step".

## Team and individual work

| Project | Stated under the purpose |
|---|---|
| ERA Solutions LMS | The platform and the original Showcase design are the team's. Robert develops features within them |
| Legacy Leaders 7 | Robert and one other developer work on the website. The contributions listed are Robert's |

## The last booking step

No picture of Square's checkout exists, and taking one could start a payment. The picture stays, and the text now says it shows the step just before checkout.

## Sources in private repositories

Legacy Leaders 7, Dark Horde and the LMS are private, and this repository is public. Direct links are in `docs/private/case-study-sources.md`, which git ignores. Robert can hand that file to a reviewer.

## Checks

| Check | Result |
|---|---|
| Types, lint, build | Clean |
| All site tests in three browsers, before Robert's answers | 436 passed, 16 skipped, 0 failed |
| The same tests after his answers | 435 passed, 16 skipped, 1 failed (explained below) |
| The failing test file after its correction | WebKit 160 of 160 on the path tests, Chromium 18 of 18, Firefox 18 of 18 |
| Normal build without the preview switch | The hidden pages return "not found" (1 passed) |
| Layout | Five pages looked at in dark and light at 1440 px and on a 390 px phone. No overflow |
| Homepage | Only the Capabilities label, the Legacy Leaders 7 description and the ERA Solutions title changed |

**The failure:** WebKit, the copper path between the development philosophy steps. The test ran down the page in fast jumps, and WebKit sometimes passed that section between two frames, so the path was never started. In all 5 failures out of 80 repeats, the path drew fully once the page went to the section. The test now goes to the section itself. The site was not changed, and the complete site run was not repeated after this correction.

The design system tests were not repeated, because nothing they cover changed. The last complete run, at `4fa5422`, was 795 passed, 24 skipped, 0 failed.

## Files changed

| File | Change |
|---|---|
| `src/content/projects.ts` | Wording, and a `credit` line for team projects |
| `src/components/site/CaseStudy.tsx` | Shows the credit line |
| `src/content/capabilities.ts` | Homepage label |
| `src/content/experience.ts` | The ERA Solutions title |
| `tests/site/philosophy.spec.ts` | Goes to the section before checking its path |
| `tests/site/case-study.spec.ts` | Checks the credit line. All other checks read the wording from the content file |
| `.gitignore` | Keeps `docs/private/` out of git |

## Known issues and deferred work

- The menu marker test that failed once in Firefox is still open. Its cause is unknown.
- Found while checking, in Liquid Mirror and not in this portfolio: its "you're booked" message appears whenever the page address says so, without checking that Square was paid. Tracked in [deferred.md](deferred.md#other-projects).
- Everything postponed is in [deferred.md](deferred.md). Next: [Phase 05](phase-05.md).

## Closeout readiness

**Closed**, 2026-12-20. The one open question, about Liquid Mirror, concerns wording the page leaves out.
