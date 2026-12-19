const all = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v) => Math.max(0, Math.min(1, v));
let queued = false, step = -1;
const CAM = { whole: [1, 0, 0], menu: [1.7, 0, 0.2], ask: [1.65, 1, 0.12], report: [1.6, 0.53, 0.72] };
// Moves the camera: [zoom, how far right 0-1, how far down 0-1].
const aim = (img) => { const [z, x, y] = CAM[img.dataset.cam]; img.style.setProperty('--z', z); img.style.setProperty('--tx', `${-(z - 1) * 100 * x}%`); img.style.setProperty('--ty', `${-(z - 1) * 100 * y}%`); };
all('.step .cam img').forEach(aim);
function draw() {
  queued = false;
  const track = document.querySelector('.track'), pin = document.querySelector('.pin');
  const end = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top) + (track.offsetHeight - pin.offsetHeight) * 0.8;
  track.style.setProperty('--grow', still.matches ? 1 : clamp(scrollY / end).toFixed(4));
  const line = document.querySelector('.line');
  if (line) line.style.setProperty('--f', still.matches ? 1 : clamp((innerHeight * 0.85 - line.getBoundingClientRect().top) / (innerHeight * 0.5)).toFixed(3));
  const steps = all('.step');
  if (!steps.length) return;
  const far = steps.map((s) => { const r = s.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); }), now = far.indexOf(Math.min(...far));
  if (now === step) return;
  step = now;
  const want = steps[now].dataset;
  all('.duo .phone').forEach((p) => p.classList.toggle('front', p.classList.contains(want.who)));
  if (want.screen) all(`.duo .${want.who} img`).forEach((i) => i.classList.toggle('on', i.dataset.s === want.screen));
  if (want.cam) all('.stage .cam img').forEach((i) => { const on = i.dataset.s === want.screen; i.classList.toggle('on', on); if (on) { i.dataset.cam = want.cam; aim(i); } });
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
all('.cmp input').forEach((i) => { i.oninput = () => i.parentElement.style.setProperty('--x', `${i.value}%`); });
// A switch shows the [data-for] parts with the chosen name.
all('.switch').forEach((s) => all('button', s).forEach((b) => { b.onclick = () => { all('button', s).forEach((o) => o.setAttribute('aria-pressed', o === b)); all('[data-for]', s.closest('section')).forEach((e) => { e.hidden = e.dataset.for !== b.dataset.v; }); }; }));
const html = document.documentElement, saved = sessionStorage.getItem('mock-theme'); if (saved) html.dataset.theme = saved;
document.querySelector('.mode').onclick = () => { html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'; sessionStorage.setItem('mock-theme', html.dataset.theme); };
