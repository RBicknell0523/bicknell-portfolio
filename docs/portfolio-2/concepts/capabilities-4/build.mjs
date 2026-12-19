// Mockup only: Capabilities as a scroll story. Run: node docs/portfolio-2/concepts/capabilities-4/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { capabilities as c } from '../../../../src/content/capabilities.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const data = (p, type) => `data:${type};base64,${read(p).toString('base64')}`;
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const dark = ds.match(/\[data-theme='dark'\] \{\n([\s\S]*?)\n\}/)[1];
const light = ds.match(/\n\[data-theme='light'\] \{\n([\s\S]*?)\n\}/)[1];
const ribbon = (t) => `--ribbon:url(${data(`../../../../public/images/ribbons/ribbon-${t}-1.webp`, 'image/webp')});`;
const disc = (cls) => `<svg class="disc ${cls}" viewBox="0 0 200 70"><path d="M2 22v24c0 12 44 22 98 22s98-10 98-22V22"/><ellipse cx="100" cy="22" rx="98" ry="20"/></svg>`;
const texts = c.areas.map((a, i) => `<article data-text="${i}"><h3>${a.name}</h3><p>${a.description}</p><ul>${a.tools.map((t) => `<li>${t}</li>`).join('')}</ul></article>`).join('');
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Capabilities mockup 4</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:url(${data('../projects/big-shoulders.woff2', 'font/woff2')})}@font-face{font-family:Inter;font-weight:100 900;src:url(${data('../projects/inter.woff2', 'font/woff2')})}
[data-theme='dark']{${dark}${ribbon('dark')}}[data-theme='light']{${light}${ribbon('light')}}${read('mockup.css')}</style></head><body>
<button type="button" class="mode">Light or dark</button>
<section>
<header class="head"><h2>The tools<br>behind the work.</h2><p>${c.intro}</p></header>
<div class="story">
<div class="pin"><div class="text">${texts}</div>
<div class="viz"><div class="tilt">
<div class="window"><div class="bar"><i></i><i></i><i></i></div><div class="site"><div class="ribbon"></div><b></b><b></b></div></div>
<ul class="checks"><li>Tested</li><li>Reviewed</li><li>Live</li></ul>
<div class="db">${disc('')}${disc('')}${disc('new')}</div><div class="wire"><i></i></div>
<button type="button" class="thing"><svg class="draw" aria-hidden="true"><rect pathLength="1"/></svg><span class="label">Book now</span><span class="fill" aria-hidden="true"><span class="label">Book now</span></span></button>
<div class="size" aria-hidden="true"><span>44 px</span></div>
<svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.6 1.6L9 19z"/></svg>
</div></div>
<nav aria-label="Steps">${c.areas.map((a, i) => `<button type="button" data-go="${i}" aria-label="${a.name}"></button>`).join('')}</nav></div></div>
</section><div class="after">The next section starts here</div>
<script>${read('story.js')}</script></body></html>`;
writeFileSync(new URL('index.html', here), page);
