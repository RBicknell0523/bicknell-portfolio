'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from 'react';

type RevealVariant = 'mask' | 'clip' | 'fade' | 'trace' | 'light';

type RevealProps<T extends ElementType> = {
  as?: T;
  /** mask: masked text lines (use with MaskLines). clip: geometric mask on the first child. fade: opacity and rise. trace: draws [data-trace-line] segments. light: lights the copper diagram (capabilities.css). */
  variant?: RevealVariant;
} & Omit<ComponentPropsWithoutRef<T>, 'as'>;

// One observer for every reveal on the page.
let observer: IntersectionObserver | null = null;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', '');
            observer?.unobserve(entry.target);
          }
        });
      },
      // threshold 0: a fully clipped child still counts, because the wrapper itself is observed.
      { threshold: 0, rootMargin: '0px 0px -12% 0px' },
    );
  }
  return observer;
}

/**
 * One-time scroll reveal. Content is visible by default; the hidden state only applies
 * under html.motion-ok (see styles/motion.css), so no-JS and reduced-motion users see it all.
 */
export function Reveal<T extends ElementType = 'div'>({ as, variant = 'fade', ...rest }: RevealProps<T>) {
  const ref = useRef<HTMLElement>(null);
  const Tag: ElementType = as ?? 'div';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.setAttribute('data-revealed', '');
      return;
    }
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  return <Tag ref={ref} data-reveal={variant} {...rest} />;
}
