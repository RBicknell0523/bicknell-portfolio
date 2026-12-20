/*
  Drives the Capabilities scroll story. The page scrolls as normal: the scroll position becomes a place in the
  story (0 to 3, one per step), written as CSS variables that capabilities.css turns into pictures.
  When scrolling pauses between two steps it carries on to the next one in the same direction.
  With motion off there is no easing, tilt or carrying on: each step simply appears.
*/
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Eased progress of v from a to b. */
const part = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const SETTLE_AFTER_MS = 130;
/** The button reads "Booked" once the answer is back, until it leaves for the finished site. */
const SENT = [1.94, 2.4] as const;

type Options = {
  track: HTMLElement;
  stage: HTMLElement;
  steps: number;
  still: boolean;
  onStep: (step: number) => void;
  onSent: (sent: boolean) => void;
};
export type Story = { go: (step: number) => void; stop: () => void };

export function followStory({ track, stage, steps, still, onStep, onSent }: Options): Story {
  const end = steps - 1;
  const texts = [...stage.querySelectorAll<HTMLElement>('[data-area]')];
  const listeners = new AbortController();
  const { signal } = listeners;
  const set = (name: string, value: number) => stage.style.setProperty(name, value.toFixed(4));

  /** Scroll distance of one step. */
  const stepSize = () => (track.offsetHeight - stage.offsetHeight) / end;
  /** False when the areas are a plain list. */
  const active = () => getComputedStyle(stage).position === 'sticky';
  /** Unlimited, so below 0 is before the story and above the last step is after it. */
  const place = () => -track.getBoundingClientRect().top / stepSize();
  const target = () => {
    const p = Math.max(-1, Math.min(end, place()));
    return still ? Math.max(0, Math.round(p)) : p;
  };

  let shown = NaN;
  let pointer = { x: 0, y: 0 };
  let tilt = { x: 0, y: 0 };
  let frame = 0;
  let before = 0;
  let step = -1;
  let sent: boolean | undefined;

  function draw(p: number) {
    // Each change plays in the middle of the scroll between two steps, so every step comes to rest.
    set('--s0', part(p, -0.75, 0));
    set('--s1', part(p, 0.12, 0.88));
    set('--s2', part(p, 1.08, 1.62));
    set('--s3', part(p, 2.12, 2.88));
    // The cursor's press, then the signal: down the wire, a new row, and the answer back up.
    set('--press', clamp(1 - Math.abs(p - 1.02) / 0.22));
    const send = clamp(p - 1);
    set('--wire', part(send, 0.58, 0.7));
    set('--down', part(send, 0.66, 0.78));
    set('--row', part(send, 0.74, 0.87));
    set('--up', part(send, 0.86, 0.97));
    const release = clamp(p - 2);
    [0, 1, 2].forEach((i) => set(`--c${i}`, part(release, 0.55 + i * 0.13, 0.7 + i * 0.13)));
    texts.forEach((text, i) => {
      const away = Math.max(p, 0) - i;
      text.style.setProperty('--o', clamp(1 - Math.abs(away) * 2.6).toFixed(3));
      text.style.setProperty('--y', (still ? 0 : -away).toFixed(3));
    });
    const nextStep = Math.round(Math.max(0, p));
    if (nextStep !== step) onStep((step = nextStep));
    const nextSent = p > SENT[0] && p < SENT[1];
    if (nextSent !== sent) onSent((sent = nextSent));
  }

  function tick(now: number) {
    frame = 0;
    if (!active()) return;
    const goal = target();
    const elapsed = Math.max(0, Math.min(now - before, 50));
    const ease = (rate: number) => 1 - Math.exp(-rate * elapsed);
    before = now;
    shown = still || Number.isNaN(shown) ? goal : shown + (goal - shown) * ease(0.009);
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    tilt.x += (pointer.x - tilt.x) * ease(0.005);
    tilt.y += (pointer.y - tilt.y) * ease(0.005);
    const tilting = Math.abs(pointer.x - tilt.x) + Math.abs(pointer.y - tilt.y) > 0.001;
    if (!tilting) tilt = { ...pointer };
    set('--tx', tilt.x);
    set('--ty', tilt.y);
    draw(shown);
    // Nothing runs once the picture has caught up.
    if (shown !== goal || tilting) frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /** The step a press is on its way to. A slow computer can pause that scroll for long enough to look finished. */
  let heading: number | null = null;
  const go = (next: number) => {
    if (!active()) return;
    heading = still ? null : next;
    window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + next * stepSize(), behavior: still ? 'instant' : 'smooth' });
    // A scroll stopped before it moves sends no scroll event, so check from here too that it arrives.
    settleSoon();
  };
  const letGo = () => {
    heading = null;
  };

  let last = window.scrollY;
  let forward = true;
  let touching = false;
  let timer = 0;
  const settle = () => {
    if (still || touching || !active()) return;
    const p = place();
    if (heading !== null && Math.abs(p - heading) >= 0.02) return go(heading);
    heading = null;
    if (p <= 0 || p >= end || Math.abs(p - Math.round(p)) < 0.02) return;
    go(forward ? Math.ceil(p) : Math.floor(p));
  };
  function settleSoon() {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, SETTLE_AFTER_MS);
  }

  const onScroll = () => {
    if (window.scrollY !== last) forward = window.scrollY > last;
    last = window.scrollY;
    wake();
    settleSoon();
  };
  const onTouchStart = () => {
    touching = true;
    letGo();
  };
  const onTouchEnd = () => {
    touching = false;
    settleSoon();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (still || event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 };
    wake();
  };
  // Only listen while the story is near the screen.
  let near: AbortController | null = null;
  const watcher = new IntersectionObserver(
    ([entry]) => {
      near?.abort();
      near = null;
      wake();
      if (!entry.isIntersecting) return;
      near = new AbortController();
      const options = { passive: true, signal: near.signal };
      last = window.scrollY;
      window.addEventListener('scroll', onScroll, options);
      window.addEventListener('touchstart', onTouchStart, options);
      // Someone scrolling by hand always wins.
      window.addEventListener('wheel', letGo, options);
      window.addEventListener('keydown', letGo, options);
      window.addEventListener('pointerdown', letGo, options);
      window.addEventListener('touchend', onTouchEnd, options);
      window.addEventListener('touchcancel', onTouchEnd, options);
      stage.addEventListener('pointermove', onPointerMove, options);
    },
    { rootMargin: '50% 0px' },
  );
  watcher.observe(track);
  window.addEventListener('resize', wake, { signal });

  return {
    go,
    stop() {
      watcher.disconnect();
      near?.abort();
      listeners.abort();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    },
  };
}
