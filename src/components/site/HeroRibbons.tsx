'use client';

import { useEffect, useRef } from 'react';
import { startRibbons, type Ribbons } from '@/lib/copper-ribbons';
import { useMotionPaused } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * Decorative copper ribbons over a static glow. The glow is in the server HTML and stays whenever
 * WebGL is missing or fails; the canvas fades in on top once it can draw (styles/site.css).
 * With motion paused or reduced, one still frame is drawn. Starts after load, so it never delays the text.
 */
export function HeroRibbons({ className }: { className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ribbons = useRef<Ribbons | null>(null);
  const paused = useMotionPaused();
  const pausedNow = useRef(paused);

  useEffect(() => {
    pausedNow.current = paused;
    ribbons.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    let timer = 0;
    const show = (ready: boolean) => wrapper.current?.setAttribute('data-ribbons', ready ? 'ready' : 'fallback');
    const start = () => {
      timer = window.setTimeout(() => {
        if (!canvas.current) return;
        ribbons.current = startRibbons(canvas.current, { paused: pausedNow.current, onReady: show });
        if (!ribbons.current) show(false);
      });
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      window.clearTimeout(timer);
      ribbons.current?.destroy();
      ribbons.current = null;
    };
  }, []);

  return (
    <div ref={wrapper} data-ribbons="idle" aria-hidden="true" className={cn('pointer-events-none', className)}>
      <div data-ribbons-glow className="absolute inset-0" />
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}
