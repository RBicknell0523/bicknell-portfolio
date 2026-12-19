const all = (s) => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v) => Math.max(0, Math.min(1, v));
let queued = false;
function draw() {
  queued = false;
  // --p: how far a section has arrived, 0 to 1.
  all('[data-p]').forEach((el) => { const t = el.getBoundingClientRect().top / innerHeight; el.style.setProperty('--p', still.matches ? 1 : clamp((0.9 - t) / 0.8).toFixed(3)); });
  // The line fills down to the middle of the screen; a stop lights up as the copper reaches it.
  const path = document.querySelector('.path'), r = path.getBoundingClientRect(), reach = still.matches ? r.height : innerHeight * 0.58 - r.top;
  path.style.setProperty('--fill', clamp(reach / r.height).toFixed(4));
  all('.stop').forEach((s) => s.classList.toggle('on', s.getBoundingClientRect().top - r.top < reach));
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
document.querySelector('.mode').onclick = () => { const h = document.documentElement; h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; };
