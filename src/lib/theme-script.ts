/*
  Theme and motion preferences, without a theme library.
  next-themes was assessed and not adopted (docs/portfolio-2/phase-02.md).

  This blocking script runs in <head> before first paint. Order matters, and each step is
  isolated so one failure cannot skip the others (Phase 02 remediation, F01):
    1. Recovery first: if React has not marked the page "entered" within 3s, remove the
       hidden motion states for good (html.motion-recovered).
    2. Theme: stored choice, else the OS. Storage errors fall back to the OS.
    3. Motion: paused when the OS asks for reduced motion OR the user paused this session.
       html.motion-ok (which arms hidden "before" states) is added last, only without
       reduced motion.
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
setTimeout(function(){if(!d.classList.contains('entered')){d.classList.add('motion-recovered');d.classList.remove('motion-ok')}},${RECOVERY_MS});
try{var p=read('localStorage','${THEME_KEY}');if(p!=='light'&&p!=='dark')p='system';
d.dataset.themePref=p;d.dataset.theme=(p==='dark'||(p==='system'&&q('(prefers-color-scheme: dark)')))?'dark':'light'}catch(e){}
try{var r=q('(prefers-reduced-motion: reduce)');
if(r||read('sessionStorage','${PAUSE_KEY}')==='1')d.classList.add('motion-paused');
if(!r)d.classList.add('motion-ok')}catch(e){}
})();`;
