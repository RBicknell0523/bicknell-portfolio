import { HOME_PATH } from '@/content/site';

/*
  The Copper Reveal: when it plays, and how it ends (docs/portfolio-2/copper-reveal.md).
  What it looks like is in styles/copper-reveal.css. The layer is components/site/CopperReveal.tsx.

  Runs in <head> after the theme script, so html already carries the theme and the motion state. It only sets
  html[data-reveal], and without that attribute the layer is never displayed. So if this script doesn't run, or fails,
  visitors get the homepage as it is.

  Plays once per tab, on the first page opened in it, if that page is the homepage. Opening a case study first counts as
  the start of the visit, so going home from there doesn't play it. If the tab's storage is blocked, it doesn't play:
  it could not know that it already had.

  It ends at the first sign that the visitor wants the page (press, key, wheel, touch, scroll, focus), when the tab is
  hidden or left, when motion is switched off, or after the animation. The stylesheet hides the layer at the end of the
  animation by itself, and MAX_MS removes it whatever happens.
*/
export const REVEAL_KEY = 'copper-reveal';
const MAX_MS = 4000;

/** PROTOTYPE ONLY: both versions, and ?reveal=a or ?reveal=b to replay one. Goes when Robert picks (deferred.md). */
const DEFAULT_VERSION = 'b';

export const revealScript = `(function(){
var d=document.documentElement,w=window,timer,quiet;
var signs=['pointerdown','keydown','wheel','touchstart','scroll','focusin'];
function end(){
delete d.dataset.reveal;clearTimeout(timer);
signs.forEach(function(s){w.removeEventListener(s,cut,true)});
w.removeEventListener('pagehide',cut);document.removeEventListener('visibilitychange',cut);document.removeEventListener('animationend',over);
if(quiet&&quiet.removeEventListener)quiet.removeEventListener('change',cut)}
/* Cut short: the page's own entrance no longer waits for the reveal either. */
function cut(){delete d.dataset.revealEntrance;end()}
function over(e){if(e.animationName==='reveal-over')end()}
try{
var asked=/[?&]reveal=([ab])\\b/.exec(location.search),played=sessionStorage.getItem('${REVEAL_KEY}');
sessionStorage.setItem('${REVEAL_KEY}','1');
var trip=performance.getEntriesByType('navigation')[0];
if((played&&!asked)||(trip&&trip.type==='back_forward')||location.pathname.replace(/\\/$/,'')!=='${HOME_PATH}'||location.hash||document.hidden)return;
if(!d.classList.contains('motion-ok')||d.classList.contains('motion-paused'))return;
quiet=matchMedia('(prefers-reduced-motion: reduce)');
signs.forEach(function(s){w.addEventListener(s,cut,{capture:true,passive:true})});
w.addEventListener('pagehide',cut);document.addEventListener('visibilitychange',cut);document.addEventListener('animationend',over);
if(quiet.addEventListener)quiet.addEventListener('change',cut);
timer=setTimeout(end,${MAX_MS});
d.dataset.reveal=asked?asked[1]:'${DEFAULT_VERSION}';d.dataset.revealEntrance='';
}catch(e){cut()}
})();`;
