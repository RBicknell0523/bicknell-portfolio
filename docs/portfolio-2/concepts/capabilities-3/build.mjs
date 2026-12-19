// Mockup only: Capabilities as a flow you press through. Run: node docs/portfolio-2/concepts/capabilities-3/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { capabilities as c } from '../../../../src/content/capabilities.ts';
import { projects } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const data = (p, type) => `data:${type};base64,${read(p).toString('base64')}`;
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const dark = ds.match(/\[data-theme='dark'\] \{\n([\s\S]*?)\n\}/)[1];
const light = ds.match(/\n\[data-theme='light'\] \{\n([\s\S]*?)\n\}/)[1];
const ribbon = (t) => `--ribbon:url(${data(`../../../../public/images/ribbons/ribbon-${t}-1.webp`, 'image/webp')});`;
const title = (id) => projects.find((p) => p.id === id).title;
// The approved areas, in the order work happens. The facts are new words: what one button looks like at each step.
const steps = [
  { area: c.areas[2], label: 'Book now', facts: [['Height', '44 px'], ['Corners', '10 px'], ['Color', 'Copper']] },
  { area: c.areas[0], label: 'Book now', facts: [['Component', 'Button'], ['States', 'Hover, focus, press'], ['On press', 'Send the booking']] },
  { area: c.areas[1], label: 'Booked', facts: [['Request', 'POST /api/bookings'], ['Database', '1 new row'], ['Response', '201 Created']] },
  { area: c.areas[3], label: 'Book now', facts: [['Tests', 'Passed'], ['Code review', 'Approved'], ['Deployment', 'Live']] },
];
const hint = 'Follow one button from design to release. Press it, or pick a step.';
const track = `<ol class="track">${steps.map((s, i) => `<li><button type="button" data-pick="${i}"><i></i><span>${s.area.name}</span></button></li>`).join('')}</ol>`;
const details = steps.map(({ area: a }, i) => `<div class="details" data-step="${i}"><h3>${a.name}</h3><p>${a.description}</p><ul class="tools">${a.tools.map((t) => `<li>${t}</li>`).join('')}</ul>
<h4>${c.examplesTitle}</h4><ul class="ex">${a.examples.map((e) => `<li><a href="#">${title(e.project)}</a><span>${e.detail}</span></li>`).join('')}</ul></div>`).join('');
const facts = steps.map((s, i) => `<dl data-step="${i}">${s.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`).join('');
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Capabilities mockup 3</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:url(${data('../projects/big-shoulders.woff2', 'font/woff2')})}@font-face{font-family:Inter;font-weight:100 900;src:url(${data('../projects/inter.woff2', 'font/woff2')})}
[data-theme='dark']{${dark}${ribbon('dark')}}[data-theme='light']{${light}${ribbon('light')}}${read('mockup.css')}</style></head><body>
<button type="button" class="mode">Light or dark</button>
<section data-at="0"><header class="head"><h2>The tools<br>behind the work.</h2><p>${c.intro}</p></header>
<p class="hint">${hint}</p>${track}
<div class="stage"><div class="copper" aria-hidden="true"></div>
<div class="demo"><div class="spot"><span class="w" aria-hidden="true"></span><span class="h" aria-hidden="true"></span><button type="button" class="thing">Book now</button></div>${facts}</div>
<div class="text">${details}</div></div>
<p class="note">${c.diagramNote}</p></section>
<script>const labels=${JSON.stringify(steps.map((s) => s.label))},sec=document.querySelector('section'),thing=document.querySelector('.thing');let at=0;
const pick=(i)=>{at=i;sec.dataset.at=i;sec.style.setProperty('--i',i);thing.textContent=labels[i];document.querySelectorAll('[data-step]').forEach(e=>e.toggleAttribute('data-on',e.dataset.step==i));document.querySelectorAll('[data-pick]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.pick==i);b.toggleAttribute('data-done',b.dataset.pick<i)})};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.pick)pick(+t.dataset.pick);else if(t===thing)pick((at+1)%4);else{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark'}});pick(0)</script></body></html>`;
writeFileSync(new URL('index.html', here), page);
