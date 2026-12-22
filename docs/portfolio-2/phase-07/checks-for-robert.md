# Checks only a real device can do

Phases 07 and 08, updated after Codex's final audit (2026-12-21). These need a real phone, a screen reader or your
Vercel account, which the test computer doesn't have. About 45 minutes in all. Write down only what looks wrong, and where.

The release goes ahead only if none of this finds something that breaks a page or blocks a visitor.

## Before you start

- **Link:** the redesign branch's Vercel preview (Vercel dashboard, the project, the latest `redesign/portfolio-2`
  deployment, Visit). The new homepage is at its root, as it will be on the live site.
- **Sign in to Vercel** on each device first: previews are protected, so only you can open them.
- **To see the opening again:** open the link in a new private tab. It plays once per tab.

## 1. iPhone (Safari)

**Copper and opening**

- [ ] First visit: the copper opening plays once, about 2 seconds, then the homepage is there
- [ ] Tapping or scrolling during the opening ends it at once
- [ ] The copper moves smoothly in the hero, with no stutter after the first second
- [ ] Swiping up over the copper scrolls the page (it never gets stuck)
- [ ] Touching and holding the copper makes it glow under your finger
- [ ] Hero text is readable outdoors, in sunlight
- [ ] "Pause motion" stops the copper and the changing word; pressing it again starts them
- [ ] Capabilities: scrolling through it draws each picture in turn, and nothing gets stuck

**Theme wave**

- [ ] Menu, then the theme button: the new theme spreads from the button as a wave, with a thin copper edge
- [ ] The menu stays open, and nothing jumps or scrolls
- [ ] Pressing it several times quickly ends on the last choice, with nothing left on screen
- [ ] Turn on Reduce Motion (Settings, Accessibility, Motion): the theme changes at once, no wave
- [ ] Light and dark: switch the phone's appearance in Settings, the site follows

**Moving around**

- [ ] The menu opens, closes, and fits with the phone on its side
- [ ] With the phone on its side, the homepage shows your name, the headline and the main button on the first screen
- [ ] Opening a case study plays the copper page transition, and the title is there when it ends
- [ ] Safari's address bar shrinking and growing never makes the page jump
- [ ] Open a case study, press Back: you return to the same place on the homepage
- [ ] Change the theme on a case study, press Back: the homepage shows the new theme at once

**Contact form** (don't send unless you mean to: see the last item)

- [ ] Press Send with the form empty: an error under each field, and the keyboard goes to the first
- [ ] The keyboard's Next button moves name, email, message in order
- [ ] Type an email like "name@": the error says how to fix it
- [ ] The keyboard shows @ for the email field
- [x] Done 2026-12-21: Robert sent one from the branch's Vercel preview; the page said "Message sent" and it arrived in his Gmail. Was: optional, the one real test email: send yourself a short message. It should say "Message sent",
      and arrive in the inbox within a minute. Replying should go to the address you typed

## 2. Android phone (Chrome)

- [ ] Same list as the iPhone, in Chrome. Reduce motion is under Settings, Accessibility, "Remove animations"

## 3. Screen reader (VoiceOver on the iPhone, or NVDA on Windows)

Turn it on (iPhone: Settings → Accessibility → VoiceOver). Swipe right to move item by item.

- [ ] The page starts with "Skip to main content", then the header links
- [ ] Using it lands on the page's content, not back at the top
- [ ] Moving by headings reads each section's heading, in order
- [ ] The opening says nothing, and doesn't stop you reaching the page
- [ ] The headline is read as one sentence, not word by word
- [ ] The changing copper word isn't read again every time it changes
- [ ] "Pause motion" is read as a toggle button, "pressed" (or "selected") while motion is paused
- [ ] The theme button says the current theme and what it switches to; the wave adds nothing to what is read
- [ ] Each project is read with its name and what it is, then its link
- [ ] Opening the menu says it is open; closing it returns you to the Menu button
- [ ] The contact form says what each field is, and reads its error messages aloud

## 4. Firefox and Safari on a computer, if you have them

Codex saw one test fail once in each of these browsers (details in `phase-08/8f/codex-final-audit.md`).
These checks cover the same situations by hand.

- [ ] Leave the homepage open for 2 minutes: the copper keeps moving smoothly and the browser stays responsive
- [ ] Pause motion, wait, then resume: the copper freezes and starts again
- [ ] Open a case study and press the theme button while the copper transition is still playing: the new theme stays,
      and nothing is left half-faded
- [ ] Back and Forward between the homepage and a case study: same scroll position, same theme
- [ ] Reload after changing the theme: the choice is kept
- [ ] Nothing is ever left stuck: no frozen transition, no half-drawn copper, no dimmed page
- [ ] The contact form shows its errors as on the phone
- [ ] Firefox: "Back to top" in the footer returns to the top every time (try it several times)

## 5. Anything else

- [ ] Nothing looks broken or cut off on a tablet, if you have one

## 6. Vercel settings (names only, never copy a value)

Vercel dashboard, the project, Settings.

- [ ] Environment Variables, Production: `GMAIL_USER` and `GMAIL_APP_PASSWORD` are listed
- [ ] Environment Variables, Production: `ENABLE_DESIGN_PREVIEW` is **not** listed
- [ ] Firewall: the rule "Contact form rate limit" is there and its action is still Log
- [ ] Deployments: the current production deployment (the old site, commit `a215322`) is there, so it can be rolled back to
- [x] The one real test email (section 1): done 2026-12-21: Robert sent one from the branch's Vercel preview; the page said "Message sent" and it arrived in his Gmail

The security policy stays in report-only mode at launch; nothing to check in Vercel for that.

## 7. Facts that may have changed

Say "still right" or give the new value. Nothing is changed without your answer.

- [ ] Classes and students you have taught (now 12 classes, 100+ students)
- [ ] ERA Solutions LMS: the features shown are still under review or merged, as the case study says
- [ ] Dark Horde: version 2.1.0 is still the latest
- [ ] Legacy Leaders 7: the business still uses that name
- [ ] Liquid Mirror: the $15 deposit and the booking steps are still how it works
- [ ] Permission still stands to show the ERA Solutions, Legacy Leaders 7 and Liquid Mirror screenshots
- [ ] The LinkedIn link opens your profile (automated checks can't, LinkedIn blocks them)
- [ ] The downloadable résumé is the final one (updated 2026-12-21 with the clearance and certifications)
