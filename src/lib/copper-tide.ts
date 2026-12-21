/*
  The Copper Tide: the theme change as a wave from the theme button (docs/portfolio-2/copper-tide.md).

  It shapes the theme change's own view transition. The browser keeps a picture of the page in the old theme, the
  page changes underneath, and the new page shows through a growing organic shape cut from the button outwards. A
  thin copper edge, the only extra element (CopperTideEdge, styles/copper-tide.css), rides on the boundary.

  Steps down, never up: without view transitions the theme simply changes; if the shape can't be animated, the
  approved cross-fade plays. Anything that should end it does so at once and leaves the new theme in place: another
  click, Pause motion, reduced motion switched on, a resize or turn of the screen, leaving the page.
*/

type Point = [number, number];

/**
 * Restrained, chosen by Robert (copper-tide.md): length, how far it leans towards the far corner, how lopsided it is,
 * how deep its S-curve is and how far that curve moves, the copper edge's width, and keyframes per wave.
 */
const WAVE = { ms: 600, reach: 0.22, skew: 0.08, flow: 0.05, turn: 0.4, edge: 2.5, keys: 30 };

const POINTS = 24;
const ROOT = '::view-transition-new(root)';
const OLD = '::view-transition-old(root)';
const EDGE = '::view-transition-new(copper-tide)';

/** The site's state easing as a function: starts at once, travels, settles (motion.css --ease-state is its CSS twin). */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}
const travel = bezier(0.62, 0.02, 0.3, 1);

/** A closed smooth curve through the points (Catmull-Rom as cubic Béziers): the same commands at every size. */
function curve(points: Point[]) {
  const n = points.length;
  const p = (i: number) => points[(i + n) % n];
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

/**
 * The wave at each moment: a shape around the button that leans towards the far side of the screen. Its leading edge,
 * the part on screen, carries one long S-curve like the edge of a hero ribbon; the side behind the button stays plain.
 * The curve moves a little along the edge as it travels. Never more than one S, so it never ripples like water.
 */
function shapes(origin: Point, toLight: boolean, v: typeof WAVE) {
  const [w, h] = [innerWidth, innerHeight];
  const corners: Point[] = [[0, 0], [w, 0], [0, h], [w, h]];
  const far = corners.reduce((a, c) => (Math.hypot(c[0] - origin[0], c[1] - origin[1]) > Math.hypot(a[0] - origin[0], a[1] - origin[1]) ? c : a));
  const lean = Math.atan2(far[1] - origin[1], far[0] - origin[0]);
  // Light spreads one way, shadow the other: the same language, not the same film run backwards.
  const spin = toLight ? 1 : -1;
  const phase = toLight ? 0.5 : 2.4;
  const form = (angle: number, t: number) => {
    const d = angle - lean;
    const front = ((1 + Math.cos(d)) / 2) ** 2;
    return 1 + v.reach * Math.cos(d) + v.skew * Math.sin(2 * d + phase) + v.flow * front * Math.sin(4 * d + phase + spin * v.turn * t);
  };
  // Big enough at the end that every point of the screen's edge is behind it, copper edge included.
  let end = 0;
  for (let i = 0; i < 64; i++) {
    const s = (i / 64) * 2 * (w + h);
    const edgePoint: Point = s < w ? [s, 0] : s < w + h ? [w, s - w] : s < 2 * w + h ? [2 * w + h - s, h] : [0, 2 * (w + h) - s];
    const angle = Math.atan2(edgePoint[1] - origin[1], edgePoint[0] - origin[0]);
    end = Math.max(end, (Math.hypot(edgePoint[0] - origin[0], edgePoint[1] - origin[1]) + v.edge * 2) / form(angle, 1));
  }
  end *= 1.03;
  const frames: { root: string; edge: string }[] = [];
  for (let k = 0; k <= v.keys; k++) {
    const t = k / v.keys;
    const r = 6 + (end - 6) * travel(t);
    const around = (radius: number) =>
      Array.from({ length: POINTS }, (_, i): Point => {
        const angle = lean + (i / POINTS) * Math.PI * 2;
        const reach = Math.max(0.5, radius * form(angle, t));
        return [origin[0] + Math.cos(angle) * reach, origin[1] + Math.sin(angle) * reach];
      });
    const half = v.edge / 2;
    frames.push({ root: `path('${curve(around(r))}')`, edge: `path(evenodd, '${curve(around(r + half))}${curve(around(Math.max(0.5, r - half)))}')` });
  }
  return frames;
}

let active: ViewTransition | null = null;

/** Ends a running tide now. The theme it was showing is already the page's theme. */
export function endTide() {
  active?.skipTransition();
}

/** Plays the theme change from `from` (the button), or returns false so the caller changes the theme another way. */
export function playTide(from: Element | null | undefined, change: () => void): boolean {
  if (!from || !document.startViewTransition) return false;
  const root = document.documentElement;
  const v = WAVE;
  const box = from.getBoundingClientRect();
  const origin: Point = [box.left + box.width / 2, box.top + box.height / 2];
  if (!box.width) return false;
  const toLight = root.dataset.theme === 'dark';

  root.dataset.tide = toLight ? 'to-light' : 'to-dark';
  root.style.setProperty('--tide-x', `${origin[0]}px`);
  root.style.setProperty('--tide-y', `${origin[1]}px`);
  const transition = document.startViewTransition(() => {
    change();
    // The edge exists only in the new picture, so it can travel on top of both.
    root.dataset.tideEdge = '';
  });
  active = transition;
  // Kept so they can be cleared at the end: finished, they would linger on the page and catch the next transition.
  const moves: Animation[] = [];

  const stop = () => transition.skipTransition();
  const watch = new MutationObserver(() => root.classList.contains('motion-paused') && stop());
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const size = `${innerWidth}x${innerHeight}`;
  const resized = () => `${innerWidth}x${innerHeight}` !== size && stop();
  watch.observe(root, { attributes: true, attributeFilter: ['class'] });
  quiet.addEventListener('change', stop);
  addEventListener('resize', resized);
  addEventListener('pagehide', stop);

  /*
    A shaped animation failed part-way. What started is stopped, the edge's picture is hidden (styles/copper-tide.css),
    and the approved cross-fade plays: same length and easing as motion.css. The browser takes no new style animations
    once a transition runs, so it is played here. If even that fails, the theme is simply there.
  */
  const fade = () => {
    moves.splice(0).forEach((move) => move.cancel());
    root.dataset.tideFade = '';
    const css = getComputedStyle(root);
    const timing = { duration: parseFloat(css.getPropertyValue('--dur-theme')) || 320, easing: css.getPropertyValue('--ease-state').trim() || 'ease', fill: 'both' as const };
    try {
      moves.push(root.animate({ opacity: [1, 0] }, { ...timing, pseudoElement: OLD }));
      moves.push(root.animate({ opacity: [0, 1] }, { ...timing, pseudoElement: ROOT }));
    } catch {
      stop();
    }
  };

  transition.ready
    .then(() => {
      const frames = shapes(origin, toLight, v);
      const timing = { duration: v.ms, easing: 'linear', fill: 'both' as const };
      try {
        moves.push(root.animate({ clipPath: frames.map((f) => f.root) }, { ...timing, pseudoElement: ROOT }));
        moves.push(root.animate({ clipPath: frames.map((f) => f.edge), opacity: frames.map((_, k) => (k / v.keys < 0.7 ? 1 : 1 - (k / v.keys - 0.7) / 0.3)) }, { ...timing, pseudoElement: EDGE }));
      } catch {
        fade();
      }
    })
    .catch(() => {});

  transition.finished
    .catch(() => {})
    .finally(() => {
      watch.disconnect();
      quiet.removeEventListener('change', stop);
      removeEventListener('resize', resized);
      removeEventListener('pagehide', stop);
      moves.forEach((move) => move.cancel());
      // A newer tide owns these now.
      if (active !== transition) return;
      active = null;
      delete root.dataset.tide;
      delete root.dataset.tideEdge;
      delete root.dataset.tideFade;
      root.style.removeProperty('--tide-x');
      root.style.removeProperty('--tide-y');
    });
  return true;
}
