'use client';

import { useEffect, useRef } from 'react';
import { PauseMotionButton } from '@/components/ui/pause-motion-button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { fromPage, navigation } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

/**
 * Phone and tablet menu (Phase 03 H3). A native <details> disclosure, so it opens even without
 * JavaScript or when hydration fails. JavaScript adds: Escape closes it and returns focus,
 * and it closes after choosing a link, clicking elsewhere, or tabbing past the end.
 */
export function MobileMenu({ home, className }: { home?: string; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const close = () => {
      menu.open = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !menu.open) return;
      close();
      menu.querySelector('summary')?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!menu.contains(event.target as Node)) close();
    };
    const onFocusOut = (event: FocusEvent) => {
      // relatedTarget is null when the window loses focus or empty space is clicked: leave it open.
      if (event.relatedTarget && !menu.contains(event.relatedTarget as Node)) close();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    menu.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      menu.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return (
    <details ref={ref} className={cn('group', className)}>
      <summary
        className={cn(
          'inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-input bg-background px-4 text-sm font-medium hover:border-primary hover:text-primary [&::-webkit-details-marker]:hidden',
          colorTransition,
        )}
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M2 5h12M2 11h12" className="group-open:hidden" />
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" className="hidden group-open:block" />
        </svg>
        Menu
      </summary>
      <nav
        aria-label="Primary"
        data-menu-panel
        className="absolute inset-x-0 top-full z-20 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-lg border border-input bg-card p-5 shadow-2xl short:max-h-[calc(100dvh-4rem)] short:p-4"
      >
        <ul>
          {navigation.map(({ label, href }) => (
            <li key={href} className="border-b border-border">
              <a
                href={fromPage(href, home)}
                onClick={() => {
                  if (ref.current) ref.current.open = false;
                }}
                className={cn('flex min-h-12 items-center text-xl font-medium hover:text-primary aria-[current]:text-primary short:min-h-11 short:text-lg', colorTransition)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        {/* The same controls as the page: one theme setting and one motion setting (Phase 06). */}
        <div className="mt-5 flex flex-wrap items-start gap-3 short:mt-3">
          <ThemeToggle className="sm:hidden" />
          <PauseMotionButton />
        </div>
      </nav>
    </details>
  );
}
