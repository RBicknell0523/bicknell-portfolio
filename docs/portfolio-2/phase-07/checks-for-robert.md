# Checks only a real device can do

Phases 07 and 08. These need a real phone or a screen reader, which the test computer doesn't have.
About 30 minutes in all. Write down only what looks wrong, and where.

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

**Theme wave**

- [ ] Menu, then the theme button: the new theme spreads from the button as a wave, with a thin copper edge
- [ ] The menu stays open, and nothing jumps or scrolls
- [ ] Pressing it several times quickly ends on the last choice, with nothing left on screen
- [ ] Turn on Reduce Motion (Settings, Accessibility, Motion): the theme changes at once, no wave
- [ ] Light and dark: switch the phone's appearance in Settings, the site follows

**Moving around**

- [ ] The menu opens, closes, and fits with the phone on its side
- [ ] Safari's address bar shrinking and growing never makes the page jump
- [ ] Open a case study, press Back: you return to the same place on the homepage
- [ ] Change the theme on a case study, press Back: the homepage shows the new theme at once

**Contact form** (don't send unless you mean to: see the last item)

- [ ] Press Send with the form empty: an error under each field, and the keyboard goes to the first
- [ ] Type an email like "name@": the error says how to fix it
- [ ] The keyboard shows @ for the email field
- [ ] Optional, and this is the one real test email: send yourself a short message. It should say "Message sent",
      and arrive in the inbox within a minute. Replying should go to the address you typed

## 2. Android phone (Chrome)

- [ ] Same list as the iPhone, in Chrome. Reduce motion is under Settings, Accessibility, "Remove animations"

## 3. Screen reader (VoiceOver on the iPhone, or NVDA on Windows)

Turn it on (iPhone: Settings → Accessibility → VoiceOver). Swipe right to move item by item.

- [ ] The page starts with "Skip to main content", then the header links
- [ ] The opening says nothing, and doesn't stop you reaching the page
- [ ] The headline is read as one sentence, not word by word
- [ ] The changing copper word isn't read again every time it changes
- [ ] "Pause motion" is read as a toggle button, "pressed" (or "selected") while motion is paused
- [ ] The theme button says the current theme and what it switches to; the wave adds nothing to what is read
- [ ] Each project is read with its name and what it is, then its link
- [ ] Opening the menu says it is open; closing it returns you to the Menu button
- [ ] The contact form says what each field is, and reads its error messages aloud

## 4. Firefox and Safari on a computer, if you have them

- [ ] Firefox: the theme wave plays, and the contact form shows its errors as on the phone
- [ ] Safari on a Mac: the same, and Back from a case study returns to the same place

## 5. Anything else

- [ ] Nothing looks broken or cut off on a tablet, if you have one
