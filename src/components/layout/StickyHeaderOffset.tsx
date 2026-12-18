'use client';

import { useEffect } from 'react';

/**
 * Keeps scroll-padding-top equal to the sticky header's real height (WCAG 2.4.11).
 *
 * The header's height changes with width, wrapping, text zoom and the pause control's
 * reduced-motion note (65px to 140px measured), so a fixed padding can't be right everywhere.
 * This sets --sticky-offset on <html> to the header height plus a 16px gap while the header is
 * sticky, and 0 when it scrolls away. Without JavaScript the CSS default (6rem) applies.
 */
export function StickyHeaderOffset({ selector = '[data-sticky-header]' }: { selector?: string }) {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(selector);
    if (!header) return;
    const root = document.documentElement;
    const update = () => {
      const sticky = getComputedStyle(header).position === 'sticky';
      const offset = sticky ? Math.ceil(header.getBoundingClientRect().height) + 16 : 0;
      root.style.setProperty('--sticky-offset', `${offset}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      root.style.removeProperty('--sticky-offset');
    };
  }, [selector]);
  return null;
}
