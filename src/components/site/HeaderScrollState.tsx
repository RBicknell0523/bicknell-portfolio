'use client';

import { useEffect } from 'react';

/**
 * Marks the sticky header as scrolled, which fades in its surface (styles/site.css). Only the surface
 * changes, never the header's size, so nothing shifts (Phase 03 H2).
 */
export function HeaderScrollState() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-sticky-header]');
    if (!header) return;
    const update = () => {
      header.toggleAttribute('data-at-top', window.scrollY < 8);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return null;
}
