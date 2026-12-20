'use client';

import { useEffect } from 'react';

/**
 * Keeps scroll-padding-top equal to the sticky header's real height (WCAG 2.4.11).
 *
 * The header's height changes with width, wrapping, text zoom and the pause control's
 * reduced-motion note (65px to 140px measured), so a fixed padding can't be right everywhere.
 * This sets --sticky-offset on <html> to the header height plus a 16px gap while the header is
 * sticky, and 0 when it scrolls away. Without JavaScript the CSS default (6rem) applies.
 *
 * The browser scrolls to a URL fragment before this runs, using that default. Changing the padding
 * afterwards doesn't move anything, so a fragment target (often a focused field) could stay under a
 * taller header (Codex second re-review). Until the visitor scrolls, clicks or types, the fragment
 * target is re-checked after each measurement and scrolled clear if the header covers it, by the
 * measured amount (Firefox's scrollIntoView still uses the old padding right after it changes). For
 * a short settling window after load (SETTLE_MS) scroll events re-check it too, because browsers
 * can restore their own fragment position as loading finishes.
 */
const SETTLE_MS = 1500;
const GAP_PX = 16;

export function StickyHeaderOffset({ selector = '[data-sticky-header]' }: { selector?: string }) {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(selector);
    if (!header) return;
    const root = document.documentElement;

    let userMoved = false;
    const interactions = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const markMoved = () => {
      userMoved = true;
      interactions.forEach((type) => window.removeEventListener(type, markMoved, true));
    };
    interactions.forEach((type) => window.addEventListener(type, markMoved, { capture: true, passive: true }));

    const fragmentTarget = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) return null;
      try {
        return document.getElementById(decodeURIComponent(hash));
      } catch {
        return null; // Malformed percent-encoding (#100%): no target, not a page error.
      }
    };

    let settled = false;
    const revealFragment = () => {
      if (userMoved || settled || getComputedStyle(header).position !== 'sticky') return;
      const target = fragmentTarget();
      if (!target) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      const top = target.getBoundingClientRect().top;
      // Further up than that, the visitor has read past it: Back or a reload returned them there (Phase 05).
      if (top < headerBottom && top > -headerBottom) {
        // Instant: this corrects a landing spot, it isn't a navigation.
        window.scrollTo({ top: window.scrollY + top - headerBottom - GAP_PX, behavior: 'instant' });
      }
    };

    const update = () => {
      const sticky = getComputedStyle(header).position === 'sticky';
      const offset = sticky ? Math.ceil(header.getBoundingClientRect().height) + GAP_PX : 0;
      root.style.setProperty('--sticky-offset', `${offset}px`);
      revealFragment();
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(revealFragment);
    };
    let settleTimer = 0;
    const startSettling = () => {
      update();
      settleTimer = window.setTimeout(() => {
        settled = true;
        window.removeEventListener('scroll', onScroll);
      }, SETTLE_MS);
    };
    if (window.location.hash) window.addEventListener('scroll', onScroll, { passive: true });

    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    window.addEventListener('resize', update);
    // The browser can re-apply its fragment scroll when loading finishes.
    if (document.readyState === 'complete') startSettling();
    else window.addEventListener('load', startSettling, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('load', startSettling);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      interactions.forEach((type) => window.removeEventListener(type, markMoved, true));
      root.style.removeProperty('--sticky-offset');
    };
  }, [selector]);
  return null;
}
