'use client';

import { useEffect } from 'react';

/**
 * Marks the header link of the section being read with aria-current, which site.css draws as a copper line.
 * A section counts while it crosses a line 40% down the window. Sections without a link (the hero and the
 * development philosophy) mark nothing. Homepage only: elsewhere the links lead to another page.
 */
export function SectionMarker() {
  useEffect(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('header nav a[href^="#"]')];
    const targets = new Set(links.map((link) => document.getElementById(link.hash.slice(1))));
    const observer = new IntersectionObserver(
      (entries) => {
        // Sections that were left first, so the one just entered always wins.
        for (const { target, isIntersecting } of entries.sort((a, b) => +a.isIntersecting - +b.isIntersecting)) {
          for (const link of links.filter(({ hash }) => hash === `#${target.id}`)) {
            if (isIntersecting) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          }
        }
      },
      { rootMargin: '-40% 0px -60%' },
    );
    for (const target of targets) if (target) observer.observe(target);
    return () => {
      observer.disconnect();
      links.forEach((link) => link.removeAttribute('aria-current'));
    };
  }, []);
  return null;
}
