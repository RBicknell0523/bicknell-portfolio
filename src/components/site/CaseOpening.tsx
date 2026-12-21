'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Project } from '@/content/projects';
import { useMotionPaused } from '@/lib/motion';
import { Shot } from './Shot';

/**
 * The main picture of a case study. It starts as a small window and grows with the first scroll, staying on screen
 * until it is full size; then the phone, if there is one, comes up over its edge. The CSS in site.css reads --grow
 * (0 to 1). Coming from another page, the project's picture lands in that small window (lib/travel-script.ts), so the
 * page never grows it twice. Without JavaScript or with motion off, it is simply full size.
 */
export function CaseOpening({ project }: { project: Project }) {
  const { image, homeImage } = project;
  const { phone } = project.caseStudy;
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const outer = track.current;
    const inner = pin.current;
    if (paused || !outer || !inner) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const pinned = getComputedStyle(inner).position === 'sticky';
      const start = outer.getBoundingClientRect().top + window.scrollY;
      // Pinned (wider screens): full size slightly before the picture lets go, so there is a moment to see it whole.
      // Phones (Phase 06) do not pin it: it reaches full size as it comes to the middle of the screen.
      const end = pinned
        ? start - parseFloat(getComputedStyle(inner).top) + (outer.offsetHeight - inner.offsetHeight) * 0.8
        : start - Math.max(0, window.innerHeight - inner.offsetHeight) / 2;
      // A picture already in the middle of the first screen is simply full size.
      const grow = end <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / end));
      outer.style.setProperty('--grow', grow.toFixed(4));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const size = new ResizeObserver(ask);
    size.observe(document.body);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      outer.style.removeProperty('--grow');
    };
  }, [paused]);

  return (
    <div ref={track} id="opening" data-case-show className="mt-10 lg:mt-12" style={{ '--ratio': image.width / image.height } as CSSProperties}>
      <div ref={pin} data-case-pin>
        <div data-case-main data-travel-picture={project.id} data-travel-swap={homeImage ? '' : undefined} className="overflow-hidden rounded-md border border-border elevate">
          <Shot image={image} sizes="(min-width: 90rem) calc(83rem + (100vw - 90rem) * 0.45), 100vw" preload className="h-auto w-full" />
        </div>
        {phone ? (
          <div data-scene-front data-case-phone className="absolute right-0 -bottom-10 w-[27%] overflow-hidden rounded-xl border lg:right-[6%] lg:-bottom-16 lg:w-[18%] lg:rounded-3xl">
            <Shot image={phone} sizes="(min-width: 64rem) 17vw, 27vw" className="h-auto w-full" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
