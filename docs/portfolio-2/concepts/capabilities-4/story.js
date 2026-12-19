const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
const story = $('.story'), pin = $('.pin'), thing = $('.thing'), still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v) => Math.max(0, Math.min(1, v)), part = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const stepSize = () => (story.offsetHeight - innerHeight) / 3;
let shown = -1, mx = 0, my = 0, tx = 0, ty = 0;
/** Position in the story: 0 to 3, one per step. Below 0 while the stage is still arriving. */
const target = () => Math.max(-1, Math.min(3, -story.getBoundingClientRect().top / stepSize()));
function draw(p) {
  const set = (k, v) => pin.style.setProperty(k, v.toFixed(4));
  // Each change plays in the middle of the scroll between two steps, so every step comes to rest.
  const [s0, s1, s2, s3] = [part(p, -0.75, 0), part(p, 0.12, 0.88), part(p, 1.08, 1.62), part(p, 2.12, 2.88)];
  set('--s0', s0); set('--s1', s1); set('--s2', s2); set('--s3', s3);
  const q = clamp((p - 1) / 1);
  set('--wire', part(q, 0.58, 0.7)); set('--down', part(q, 0.66, 0.78)); set('--up', part(q, 0.86, 0.97)); set('--row', part(q, 0.74, 0.87));
  set('--press', p > 0.8 && p < 1.25 ? 1 - Math.abs(p - 1.02) / 0.23 : 0);
  const r = clamp(p - 2);
  ['--c0', '--c1', '--c2'].forEach((k, i) => set(k, part(r, 0.55 + i * 0.13, 0.7 + i * 0.13)));
  all('[data-text]').forEach((el, i) => { const d = Math.max(p, 0) - i, o = clamp(1 - Math.abs(d) * 2.6); el.style.opacity = o; el.style.translate = `0 ${still.matches ? 0 : -d * 5}rem`; el.style.visibility = o ? 'visible' : 'hidden'; });
  const now = Math.round(Math.max(0, p));
  all('[data-go]').forEach((b, i) => b.toggleAttribute('aria-current', i === now));
  all('.label').forEach((l) => { l.textContent = p > 1.94 && p < 2.4 ? 'Booked' : 'Book now'; });
}
function frame() {
  const t = still.matches ? Math.round(target()) : target();
  shown += (t - shown) * (still.matches ? 1 : 0.14);
  if (Math.abs(t - shown) < 0.0005) shown = t;
  tx += (mx - tx) * 0.08; ty += (my - ty) * 0.08;
  pin.style.setProperty('--tx', tx.toFixed(3)); pin.style.setProperty('--ty', ty.toFixed(3));
  draw(shown); requestAnimationFrame(frame);
}
const go = (i) => scrollTo({ top: story.getBoundingClientRect().top + scrollY + i * stepSize(), behavior: still.matches ? 'auto' : 'smooth' });
all('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
thing.addEventListener('click', () => go(Math.min(3, Math.round(Math.max(0, target())) + 1)));
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !still.matches) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } });
$('.mode').addEventListener('click', () => { const h = document.documentElement; h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; });
// One scroll, one step: when scrolling pauses between two steps, carry on to the next one in that direction.
let last = scrollY, way = 1, timer, touching = false;
const settle = () => {
  const p = -story.getBoundingClientRect().top / stepSize();
  if (touching || p <= 0 || p >= 3 || Math.abs(p - Math.round(p)) < 0.02) return;
  go(way > 0 ? Math.ceil(p) : Math.floor(p));
};
const later = () => { clearTimeout(timer); timer = setTimeout(settle, 130); };
addEventListener('scroll', () => { if (scrollY !== last) way = scrollY > last ? 1 : -1; last = scrollY; later(); }, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const end of ['touchend', 'touchcancel']) addEventListener(end, () => { touching = false; later(); }, { passive: true });
frame();
