/*
  The page's side of the copper ribbons (drawing: copper-engine.ts).
  Phase 07: setting up graphics froze the page for 250 to 425 ms, so the copper draws in a worker where the browser
  can (copper.worker.ts). The page keeps the work only it can do: measuring the canvas, watching the pointer, the theme
  and whether the hero is on screen. It sends only what changed, and pointer moves at most once a frame.

  If the worker can't draw, the same drawing runs on the page, on a fresh canvas: a canvas handed to a worker can't be
  used here again. If that fails too, the static glow stays (styles/site.css).
*/
import { CONTEXT, startEngine, type Colors, type Pointer, type State } from './copper-engine';
import type { FromWorker, ToWorker } from './copper.worker';

/** How strongly a finger lights the copper, against 1 for a mouse: a touch is a quieter answer. */
const FINGER = 0.6;
/**
 * A worker that hasn't drawn its first frame in this long, with the tab in view, is treated as failed (Phase 8E: the limit
 * used to end at the worker's first message, so one that stalled while setting up graphics left only the glow).
 */
const WORKER_SILENT_MS = 10_000;
/** A lost graphics context the browser hasn't given back in this long, with the page in view: start again on a fresh canvas. */
const LOST_MS = 5_000;

/** Where the copper is drawn: in a worker, on the page, or nowhere (the static glow). Shown on the hero for tests. */
export type Renderer = 'worker' | 'page' | 'none';
const ORDER = ['worker', 'page'] as const;

type Options = {
  paused: boolean;
  /** true once the ribbons have drawn, false while they can't (the static glow shows). */
  onReady: (ready: boolean) => void;
  onRenderer: (renderer: Renderer) => void;
};

export type Ribbons = { setPaused: (paused: boolean) => void; destroy: () => void };

type Drawing = { update: (patch: Partial<State>) => void; destroy: () => void };
type Report = { drawn: (ok: boolean) => void; failed: () => void };

export function startRibbons(stage: HTMLElement, { paused, onReady, onRenderer }: Options): Ribbons {
  const root = document.documentElement;
  const small = matchMedia('(max-width: 63.99rem)').matches;

  const readColors = (): Colors => {
    const css = getComputedStyle(root);
    const rgb = (token: string) => css.getPropertyValue(token).split(',').map((v) => parseFloat(v) / 255);
    return { lo: rgb('--graphic-lo'), acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi'), day: rgb('--graphic-base')[0] > 0.5 ? 1 : 0 };
  };
  const measure = () => ({ width: stage.clientWidth, height: stage.clientHeight, ratio: window.devicePixelRatio || 1 });

  let onScreen = true;
  const state: State = { paused, visible: !document.hidden, size: measure(), colors: readColors(), pointer: null };
  let drawing: Drawing | null = null;
  const update = (patch: Partial<State>) => {
    Object.assign(state, patch);
    drawing?.update(patch);
  };

  // --- Where it draws, and what happens when that fails ---------------------------------------------------------------

  let canvas: HTMLCanvasElement | null = null;
  const freshCanvas = () => {
    const next = document.createElement('canvas');
    next.className = 'absolute inset-0 size-full';
    if (canvas) canvas.replaceWith(next);
    else stage.append(next);
    canvas = next;
    return next;
  };

  const inWorker = (surface: HTMLCanvasElement, report: Report): Drawing | null => {
    if (typeof Worker === 'undefined' || typeof surface.transferControlToOffscreen !== 'function') return null;
    let worker: Worker;
    let offscreen: OffscreenCanvas;
    try {
      worker = new Worker(new URL('./copper.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      return null;
    }
    try {
      offscreen = surface.transferControlToOffscreen();
    } catch {
      worker.terminate();
      return null;
    }
    /*
      Counts only while the tab is in view: a hidden tab may hold back the worker's frames, and the shader is built frame
      by frame. Each return to the tab gives it the full time again.
    */
    let silent = 0;
    let waiting = true;
    const countDown = () => {
      window.clearTimeout(silent);
      if (waiting && !document.hidden) silent = window.setTimeout(report.failed, WORKER_SILENT_MS);
    };
    const stopCounting = () => {
      waiting = false;
      window.clearTimeout(silent);
      document.removeEventListener('visibilitychange', countDown);
    };
    document.addEventListener('visibilitychange', countDown);
    countDown();
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      // Its first report, drawn or not, ends the wait. A later loss is handled by the lost-context wait (begin).
      stopCounting();
      report.drawn(data.ok);
    };
    // A script that won't load, an error while drawing, a message it can't read: draw on the page instead.
    worker.onerror = (event) => {
      event.preventDefault();
      report.failed();
    };
    worker.onmessageerror = report.failed;
    const post = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
    post({ type: 'start', canvas: offscreen, small, ...state }, [offscreen]);
    return {
      update: (patch) => post({ type: 'update', patch }),
      destroy: () => {
        stopCounting();
        worker.terminate(); // Ends it at once, with its graphics memory.
      },
    };
  };

  const onPage = (surface: HTMLCanvasElement, report: Report): Drawing | null => {
    const gl = surface.getContext('webgl', CONTEXT);
    if (!gl) return null;
    return startEngine(surface, gl, {
      ...state,
      small,
      onReady: report.drawn,
      // Lets tests see whether it moves, how strongly a pointer lights it, and its detail.
      onFrame: ({ frame, lit, detail, still }) => {
        surface.dataset.frame = String(frame);
        surface.dataset.lit = lit.toFixed(2);
        surface.dataset.detail = String(detail);
        surface.dataset.still = String(still);
      },
    });
  };

  let attempt = 0;
  let lostTimer = 0;
  let giveUp: (() => void) | null = null; // Set while a lost context may still come back.
  /** Counts only while the page is in view: phones take graphics from a hidden tab and give them back on return. */
  const waitForRestore = () => {
    window.clearTimeout(lostTimer);
    if (giveUp && !document.hidden) lostTimer = window.setTimeout(giveUp, LOST_MS);
  };
  /** Tries each place to draw in turn, from `from`, on a fresh canvas each time. */
  const begin = (from: number) => {
    drawing?.destroy();
    drawing = null;
    giveUp = null;
    waitForRestore();
    for (let i = from; i < ORDER.length; i++) {
      const token = ++attempt;
      const current = () => token === attempt;
      let shown = false;
      // Never restart from inside the drawing's own callback.
      const next = () => window.setTimeout(() => current() && begin(i + 1));
      const report: Report = {
        drawn: (ok) => {
          if (!current()) return;
          onReady(ok);
          giveUp = !ok && shown ? next : null; // Lost after drawing: give the browser time to restore it.
          waitForRestore();
          if (ok) shown = true;
          else if (!shown) next(); // Never drew: try the next place.
        },
        failed: () => current() && next(),
      };
      const surface = freshCanvas();
      const started = ORDER[i] === 'worker' ? inWorker(surface, report) : onPage(surface, report);
      if (started && current()) {
        drawing = started;
        onRenderer(ORDER[i]);
        return;
      }
    }
    onRenderer('none');
    onReady(false);
  };

  // --- What the page watches --------------------------------------------------------------------------------------------

  const resize = new ResizeObserver(() => update({ size: measure() }));
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update({ visible: onScreen && !document.hidden });
  });
  const onVisibility = () => {
    update({ visible: onScreen && !document.hidden });
    waitForRestore();
  };
  const theme = new MutationObserver(() => update({ colors: readColors() }));

  // A mouse, or a finger resting on the copper. Turned into a place over the canvas once a frame, not on every event.
  let held: { x: number; y: number; strength: number } | null = null;
  let pointerFrame = 0;
  const sendPointer = () => {
    pointerFrame = 0;
    let pointer: Pointer = null;
    if (held) {
      const box = stage.getBoundingClientRect();
      const within = (v: number) => Math.min(1, Math.max(0, v));
      pointer = { x: within((held.x - box.left) / Math.max(1, box.width)), y: within(1 - (held.y - box.top) / Math.max(1, box.height)), strength: held.strength };
    }
    update({ pointer });
  };
  const queuePointer = () => {
    pointerFrame ||= requestAnimationFrame(sendPointer);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') held = { x: event.clientX, y: event.clientY, strength: 1 };
    else if (finger === event.pointerId) held = { x: event.clientX, y: event.clientY, strength: FINGER };
    else return;
    queuePointer();
  };
  const onLeave = () => {
    held = null;
    queuePointer();
  };
  // The canvas moves under a resting mouse as the page scrolls.
  const onScroll = () => held && queuePointer();
  /*
    Touch (Phase 06). Listeners are passive and never cancel anything, so swipes, taps and links work as before. The light
    follows a finger only while it rests or moves slowly on the copper: once the browser takes the gesture as a scroll it
    sends pointercancel, and the light settles back. Nothing is tracked while the page scrolls.
  */
  let finger: number | null = null;
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    const box = stage.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return;
    finger = event.pointerId;
    onPointer(event);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== finger) return;
    finger = null;
    onLeave();
  };

  resize.observe(stage);
  visibility.observe(stage);
  theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, onUp, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  begin(0);

  return {
    setPaused(next) {
      update({ paused: next });
    },
    destroy() {
      attempt++;
      drawing?.destroy();
      drawing = null;
      giveUp = null;
      window.clearTimeout(lostTimer);
      cancelAnimationFrame(pointerFrame);
      resize.disconnect();
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onDown);
      for (const type of ['pointerup', 'pointercancel'] as const) window.removeEventListener(type, onUp);
      window.removeEventListener('scroll', onScroll);
      root.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas?.remove();
      canvas = null;
    },
  };
}
