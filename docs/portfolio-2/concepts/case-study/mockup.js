const all = (s) => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
let day = 'weekday', queued = false;
const hours = { weekday: 'Evenings: 5:00 PM and 6:00 PM', weekend: 'Full days: 8:00 AM to 4:00 PM' };
function draw() {
  queued = false;
  const show = document.querySelector('.show'), t = show.getBoundingClientRect().top / innerHeight;
  show.style.setProperty('--p', still.matches ? 1 : Math.max(0, Math.min(1, (0.62 - t) / 0.45)).toFixed(3));
  // The step nearest the middle of the screen is the one on the phone.
  const steps = all('.step'), far = steps.map((s) => { const r = s.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); });
  const now = far.indexOf(Math.min(...far));
  const want = ['details', 'cart', day, 'confirm'][now], imgs = all('.stage img'), at = imgs.findIndex((i) => i.dataset.s === want);
  imgs.forEach((img, i) => { img.classList.toggle('on', i === at); img.classList.toggle('past', i < at); });
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
function pick(next) {
  day = next;
  all('.days button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.d === day));
  document.querySelector('.hours').textContent = hours[day];
  const img = document.querySelector('.step [data-day]'), from = all('.stage img').find((i) => i.dataset.s === day);
  img.src = from.src; img.alt = from.alt;
  draw();
}
all('.days button').forEach((b) => { b.onclick = () => pick(b.dataset.d); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); pick(day);
document.querySelector('.mode').onclick = () => { const h = document.documentElement; h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; };
