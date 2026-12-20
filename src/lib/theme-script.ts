/*
  Theme and motion preferences, without a theme library.
  next-themes was assessed and not adopted (docs/portfolio-2/phase-02.md).

  This blocking script runs in <head> before first paint. Order matters, and each step is
  isolated so one failure cannot skip the others (Phase 02 remediation, F01):
    1. Recovery first: if React has not hydrated within 3s, remove the hidden motion states
       for good (html.motion-recovered). It waits for hydration (html[data-hydrated]), not for the
       entrance to finish: a page left mid-entrance and restored by Back had its entrance frozen
       in the cache, and the timer then switched motion off for good (refinement-5.md).
    2. Theme: stored choice, else the OS. Storage errors fall back to the OS.
    3. Motion: paused when the OS asks for reduced motion OR the user paused this session.
       html.motion-ok (which arms hidden "before" states) is added last, only without
       reduced motion.
    4. Back and Forward can restore a page from the browser's cache as it was left. Theme and pause
       may have changed on another page since, so both are read again on pageshow (persisted),
       before that page is shown. A value that cannot be read keeps the page's own (blocked storage).
  Without JavaScript none of this runs: content stays visible and CSS follows the OS theme.

  CSP: this is an inline script with no per-request values, so a future Content-Security-Policy
  can allow it by its sha256 hash instead of 'unsafe-inline'. The remediation report gives the
  current hash and how to recompute it after editing this string.
*/
export const THEME_KEY = 'theme';
export const PAUSE_KEY = 'motion-paused';
export const RECOVERY_MS = 3000;

export const themeScript = `(function(){var d=document.documentElement;
function read(s,k){try{return window[s].getItem(k)}catch(e){return null}}
function q(m){try{return window.matchMedia(m).matches}catch(e){return false}}
setTimeout(function(){if(!('hydrated' in d.dataset)){d.classList.add('motion-recovered');d.classList.remove('motion-ok')}},${RECOVERY_MS});
function theme(again){try{var p=read('localStorage','${THEME_KEY}');
if(p!=='light'&&p!=='dark')p=again&&p!=='system'?d.dataset.themePref||'system':'system';
d.dataset.themePref=p;d.dataset.theme=(p==='dark'||(p==='system'&&q('(prefers-color-scheme: dark)')))?'dark':'light'}catch(e){}}
function motion(again){try{var r=q('(prefers-reduced-motion: reduce)'),s=read('sessionStorage','${PAUSE_KEY}');
d.classList.toggle('motion-paused',r||(s===null&&again?d.classList.contains('motion-paused'):s==='1'));
d.classList.toggle('motion-ok',!r&&!d.classList.contains('motion-recovered'))}catch(e){}}
theme();motion();
addEventListener('pageshow',function(e){if(e.persisted){theme(1);motion(1)}});
})();`;
