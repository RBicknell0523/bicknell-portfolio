// Mockup only: two calmer Capabilities sections, from the site's own content. Run: node docs/portfolio-2/concepts/capabilities-2/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { capabilities as c, diagramLabels as L } from '../../../../src/content/capabilities.ts';
import { projects } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const data = (p, type) => `data:${type};base64,${read(p).toString('base64')}`;
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const dark = ds.match(/\[data-theme='dark'\] \{\n([\s\S]*?)\n\}/)[1];
const light = ds.match(/\n\[data-theme='light'\] \{\n([\s\S]*?)\n\}/)[1];
const ribbon = (t) => `--ribbon:url(${data(`../../../../public/images/ribbons/ribbon-${t}-1.webp`, 'image/webp')});`;
const title = (id) => projects.find((p) => p.id === id).title;
const details = (a) => `<p class="desc">${a.description}</p><ul class="tools">${a.tools.map((t) => `<li>${t}</li>`).join('')}</ul>
<h4>${c.examplesTitle}</h4><ul class="ex">${a.examples.map((e) => `<li><a href="#">${title(e.project)}</a><span>${e.detail}</span></li>`).join('')}</ul>`;
const list = `<ul class="areas">${c.areas.map((a, i) => `<li data-area="${i}"><h3><button type="button" data-pick="${i}">${a.name}</button></h3><div class="more"><div>${details(a)}</div></div></li>`).join('')}</ul>`;
const head = `<header class="head"><h2>The tools<br>behind the work.</h2><p>${c.intro}</p></header>`;
const stops = ['repository', 'deploy', 'browser', 'ui', 'api', 'database'];
const line = `<div class="line" role="img" aria-label="${c.diagramTitle}">${stops.map((id) => `<span data-n="${id}"><i></i>${L[id].name}</span>`).join('')}</div>`;
const page = `<!doctype html><html lang="en" data-theme="dark" data-option="a"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Capabilities mockup 2</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:url(${data('../projects/big-shoulders.woff2', 'font/woff2')})}@font-face{font-family:Inter;font-weight:100 900;src:url(${data('../projects/inter.woff2', 'font/woff2')})}
[data-theme='dark']{${dark}${ribbon('dark')}}[data-theme='light']{${light}${ribbon('light')}}${read('mockup.css')}</style></head><body>
<div class="bar"><button type="button" data-opt="a">Option A</button><button type="button" data-opt="b">Option B</button><button type="button" data-mode>Light or dark</button></div>
<section><div class="copper" aria-hidden="true"></div>${head}${line}${list}</section>
<script>const covers=${JSON.stringify(c.areas.map((a) => a.covers))},root=document.documentElement,all=(s)=>document.querySelectorAll(s);
const pick=(i)=>{all('[data-area]').forEach(a=>a.toggleAttribute('data-on',a.dataset.area==i));all('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick==i));all('[data-n]').forEach(n=>n.toggleAttribute('data-on',covers[i].includes(n.dataset.n)));root.style.setProperty('--i',i)};
const option=(o)=>{root.dataset.option=o;all('[data-opt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.opt===o))};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.pick)pick(+t.dataset.pick);else if(t.dataset.opt)option(t.dataset.opt);else root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'});pick(0);option('a')</script></body></html>`;
writeFileSync(new URL('index.html', here), page);
