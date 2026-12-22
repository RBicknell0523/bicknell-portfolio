# Copper: sharper pictures, smoother and livelier animation

**Date:** 2026-12-20. **Status:** built, waiting for Robert.
**Asked by Robert:** the copper pictures look pixelated, and the animation should be smoother, better quality and more reactive to the mouse.

## Pictures

| | Before | After |
|---|---|---|
| Size | 1920 x 1080 | 3840 x 2160, and 1920 x 1080 for small screens |
| Format | WebP, compressed again by the image service | AVIF, served as made. WebP for browsers that cannot read AVIF |
| File | About 25 KB | 47 to 58 KB, or 21 to 27 KB for the small one |
| Result | Visible blocks in the metal | Smooth, with fine brushed lines |

- Same three moments of the animation as before, so the compositions did not change.
- Used behind the three large projects, in Capabilities and in Contact.
- `scripts/ribbon-stills.mjs` makes them again after a change to the animation.

## Animation

| | Before | After |
|---|---|---|
| Frames a second on Robert's PC | 21 to 27 | 80 |
| Frames a second at phone size, same PC | 17 to 20 | 40 |
| Sharpness | Fewer pixels than the screen shows | The screen's own resolution, up to 2x |
| Twists in the metal | Pinched to a jagged point | One smooth curve |
| Busy or slow computers | Same work for everyone | Draws less detail when it cannot keep up, and tries again after a calm spell |

## Mouse

| What | How it answers |
|---|---|
| Metal | Bends towards the pointer |
| Light | Brightens where the pointer is |
| Fast movement | Tugs the metal and sends a ripple along it |
| Pointer leaves | Settles back |

Made about a third calmer at Robert's request, the same day: smaller bends, a softer light, a gentler ripple, and a slower follow.

Paused and reduced motion still show one still picture.

## Checks

| Check | Result |
|---|---|
| Complete run, Chromium, Firefox and WebKit | 872 passed, 28 skipped, 0 failed |
| After that, one change: detail comes back after a busy spell. Hero and Projects tests again, three browsers | 187 passed, 20 skipped, 0 failed |
| After the calmer mouse effect: the animation and contrast tests in Chromium | 15 passed |
| Text contrast over the copper, mouse in different places, both themes, three sizes | Passes |
| Built without the preview flag, before that last change | Preview pages return 404, the live homepage works |

The frame rates were measured with the computer idle. With a game running beside it, the same page drew 53 to 57 a second on desktop sizes.

## Evidence

- [Pictures, before above and after below](copper-quality/pictures-before-after.webp)
- [Mouse: resting, two positions, and a fast flick](copper-quality/mouse.webp)

## Still open

- Not checked: a real phone, a slow laptop, and the speed score.
- The case study pictures of this homepage show the copper from before this change.
