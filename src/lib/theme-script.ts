/*
  Theme and motion preferences, without a theme library.
  next-themes was assessed and not adopted (docs/portfolio-2/phase-02.md): its last release is
  March 2025 and it has open React 19.2 dev errors ("Encountered a script tag").

  The blocking script below runs in <head> before first paint, so there is no flash of the
  wrong theme. It also decides whether reveal motion may hide content (html.motion-ok).
*/
export const THEME_KEY = 'theme';
export const PAUSE_KEY = 'motion-paused';

export const themeScript = `(function(){try{
var d=document.documentElement,p=localStorage.getItem('${THEME_KEY}');
if(p!=='light'&&p!=='dark')p='system';
var dark=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
d.dataset.theme=dark?'dark':'light';d.dataset.themePref=p;
var r=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!r)d.classList.add('motion-ok');
if(r||sessionStorage.getItem('${PAUSE_KEY}')==='1')d.classList.add('motion-paused');
setTimeout(function(){if(!d.classList.contains('entered'))d.classList.remove('motion-ok')},3000);
}catch(e){}})();`;
