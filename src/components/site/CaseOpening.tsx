'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { ProjectImage } from '@/content/projects';
import { useMotionPaused } from '@/lib/motion';

/**
 * The main picture of a case study. It starts as a small window and grows with the first scroll, staying on screen
 * until it is full size; then the phone, if there is one, comes up over its edge. The CSS in site.css reads --grow
 * (0 to 1). Without JavaScript or with motion off, it is simply full size.
 */
export function CaseOpening({ image, phone }: { image: ProjectImage; phone?: ProjectImage }) {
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
      const top = outer.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(inner).top);
      // Full size slightly before the picture lets go, so there is a moment to see it whole.
      const end = top + (outer.offsetHeight - inner.offsetHeight) * 0.8;
      outer.style.setProperty('--grow', Math.min(1, Math.max(0, window.scrollY / end)).toFixed(4));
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
    <div ref={track} data-case-show className="mt-10 lg:mt-12" style={{ '--ratio': image.width / image.height } as CSSProperties}>
      <div ref={pin} data-case-pin>
        <div data-case-main className="overflow-hidden rounded-md border border-border elevate">
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 90rem) calc(83rem + (100vw - 90rem) * 0.45), 100vw" preload className="h-auto w-full" />
        </div>
        {phone ? (
          <div data-scene-front data-case-phone className="absolute right-0 -bottom-10 w-[27%] overflow-hidden rounded-xl border lg:right-[6%] lg:-bottom-16 lg:w-[18%] lg:rounded-3xl">
            <Image src={phone.src} alt={phone.alt} width={phone.width} height={phone.height} sizes="(min-width: 64rem) 17vw, 27vw" className="h-auto w-full" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
