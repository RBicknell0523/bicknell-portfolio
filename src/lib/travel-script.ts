import { caseStudyPath, HOME } from '@/content/site';

/*
  Travel between the homepage and the case studies (Phase 05).

  Links stay ordinary links and every page still loads in full. The browser animates the change itself
  (cross-document view transitions, switched on in styles/travel.css), also for Back and Forward.
  This script only names what both pages share, just before the old page is left and just before the new one shows:
    - each word of a project's title, with the line it is on. A word moves if it is on the same line on both pages,
      and fades otherwise: nothing is stretched, and no word crosses another
    - the project's picture. On the homepage, the small screen in front of it fades on its own layer
    - the header, which stays where it is
  Names carry the project's id, so only true matches move. Parts that are off screen are not named.

  It must run in <head>: `pagereveal` fires before the first frame. Nothing here can stop a navigation. Browsers without
  the events never call it, and paused motion skips the transition on both sides.
  Same CSP note as theme-script.ts: no per-request values, so it can be allowed by hash.
*/

/** Longest wait for a picture that is still downloading. The travelling picture stays in view meanwhile. */
const PICTURE_WAIT_MS = 900;

export const travelScript = `(function(){
if(!('onpagereveal' in window))return;
var d=document.documentElement,HOME='${HOME.replace(/\/$/, '')}',WORK='${caseStudyPath('')}',named=[];
/* '' is the homepage, a project id is its case study, null is anything else. */
function place(u){try{u=new URL(u);var p=u.pathname.replace(/\\/$/,'');
if(u.origin!==location.origin)return null;
return p===HOME?'':p.indexOf(WORK)===0?p.slice(WORK.length):null}catch(e){return null}}
function name(el,n,c){el.style.viewTransitionName=n;el.style.viewTransitionClass=c;named.push(el)}
function clear(){named.forEach(function(el){el.style.viewTransitionName=el.style.viewTransitionClass=el.style.display=''});named=[];
delete d.dataset.travel;delete d.dataset.travelWait}
function seen(el){var r=el.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth}
function share(a,b){
[a,b].forEach(function(id){if(!id)return;
document.querySelectorAll('[data-travel-title="'+id+'"]').forEach(function(t){if(!seen(t))return;var line=-1,top=-1e9;
[].map.call(t.children,function(w){var y=w.getBoundingClientRect().top;if(y>top+4){line++;top=y}return line}).forEach(function(n,i){var w=t.children[i];w.style.display='inline-block';name(w,'title-'+id+'-'+i+'-'+n,'travel-word')})});
document.querySelectorAll('[data-travel-picture="'+id+'"]').forEach(function(p){if(seen(p))name(p,'picture-'+id,'travel-picture'+(p.hasAttribute('data-travel-swap')&&(a===''||b==='')?' travel-swap':''))})});
var f=document.querySelector('[data-travel-front="'+(a||b)+'"]');if(f&&(a===''||b===''))name(f,'front','travel-front');
var h=document.querySelector('[data-sticky-header]');if(h&&seen(h))name(h,'site-header','travel-header')}
function begin(t,a,b){clear();
/* A skipped transition rejects these. The page is already usable, so there is nothing to report. */
t.ready.catch(function(){});t.finished.then(clear,clear);
if(d.classList.contains('motion-paused')){t.skipTransition();return false}
if(a===null||b===null)return false;
share(a,b);return true}
function from(){try{return place(navigation.activation.from.url)}catch(e){return null}}
var here=place(location.href),came=from();
/* Coming from a page that shares a project: hold the first frame until that part of the page has been read. */
if(came!==null&&here!==null&&came!==here&&!d.classList.contains('motion-paused')){
var l=document.createElement('link');l.rel='expect';l.href='#'+(here?'opening':came);l.setAttribute('blocking','render');document.head.append(l)}
addEventListener('pageswap',function(e){if(e.viewTransition)begin(e.viewTransition,place(location.href),e.activation&&e.activation.entry?place(e.activation.entry.url):null)});
addEventListener('pagereveal',function(e){var t=e.viewTransition;if(!t)return clear();
var a=from(),b=place(location.href);
/* Firefox and Safari can get here before they have scrolled to the #project in the address. */
try{var g=navigation.activation.navigationType!=='traverse'&&location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
if(g&&!d.classList.contains('motion-paused'))g.scrollIntoView({behavior:'instant'})}catch(x){}
if(!begin(t,a,b))return;
/* Safari leaves the page itself out when it arrives scrolled, so its main part gets a layer of its own. */
var m=document.querySelector('main');if(m&&navigator.vendor.indexOf('Apple')===0)name(m,'page','travel-page');
d.dataset.travel=a===''?'open':b===''?'close':'next';
/* The entrance belongs to a first visit. Arriving this way is already an entrance. */
d.dataset.arrived='';
var p=b&&document.querySelector('[data-travel-picture="'+b+'"] img');
if(p&&!p.complete){d.dataset.travelWait='';var go=function(){delete d.dataset.travelWait};
p.addEventListener('load',go,{once:true});p.addEventListener('error',go,{once:true});setTimeout(go,${PICTURE_WAIT_MS})}});
})();`;
