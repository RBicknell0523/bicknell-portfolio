// Mockup only: writes index.html from the site's own project content. Run: node docs/portfolio-2/concepts/projects/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { projects, archiveProjects, work } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const IMG = '../../../../public';
const css = readFileSync(new URL('mockup.css', here), 'utf8');
const ds = readFileSync(new URL('../../../../src/styles/design-system.css', here), 'utf8').replace(/\r/g, '');
const dark = ds.match(/\[data-theme='dark'\] \{\n([\s\S]*?)\n\}/)[1];
const light = ds.match(/\n\[data-theme='light'\] \{\n([\s\S]*?)\n\}/)[1];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const img = (i, extra = '') => `<img src="${IMG}${i.src}" alt="${esc(i.alt)}" width="${i.width}" height="${i.height}" ${extra}>`;
const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
const out = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const parts = (p) => `<div class="part"><h4>${work.partTitle}</h4><ul>${p.part.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
const actions = (p, metal) => `<div class="actions"><a class="btn ${metal ? 'metal' : ''}" href="#">Read the case study ${arrow}</a>${p.link ? `<a class="link" href="#">${p.link.label} ${out}</a>` : ''}</div>`;
// Which real screen sits in front: an index into the project's own gallery.
const front = { 'liquid-mirror': 1, 'era-lms': 0, 'legacy-leaders-7': 0 };
const scene = (p, i) => `
<article class="scene ${p.id} ${i % 2 ? 'flip' : ''}">
  <h3>${p.title}</h3>
  <div class="stage">
    <div class="ribbon" aria-hidden="true"><i style="--d:url(ribbon-dark-${[1, 2, 0][i]}.webp);--l:url(ribbon-light-${[1, 2, 0][i]}.webp)"></i></div>
    <div class="main">${img(p.image)}</div>
    <div class="front">${img(p.caseStudy.gallery[front[p.id]])}</div>
  </div>
  <div class="text"><p>${esc(p.description)}</p>${parts(p)}${actions(p, true)}</div>
</article>`;
const card = (p) => `
<article class="card"><div class="pic">${p.id === 'portfolio-2' ? `<img src="portfolio-2-new.webp" alt="" width="1600" height="1000">` : img(p.image)}</div>
<h3>${p.title}</h3><p>${esc(p.description)}</p>${parts(p)}${actions(p)}</article>`;
const row = (p) => `<li><h4>${p.title}</h4><p>${esc(p.description)}</p><div><b>${p.type}</b><span>${p.tools.join(', ')}</span></div><a class="link" href="#">View the code ${out}</a></li>`;
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Projects mockup</title>
<style>[data-theme='dark']{${dark}}[data-theme='light']{${light}}${css}</style></head><body>
<div class="bar"><span>Projects mockup</span><button type="button" onclick="const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'">Switch light or dark</button></div>
<section><header class="head"><h2>Ideas into<br>implementation.</h2><p>${esc(work.intro)}</p></header>
${projects.slice(0, 3).map(scene).join('')}
<div class="pair">${projects.slice(3).map(card).join('')}</div>
<p class="note">${esc(work.aiNote)}</p>
<div class="earlier"><h3>${work.archiveTitle}</h3><ul>${archiveProjects.map(row).join('')}</ul></div>
</section></body></html>`;
// One self-contained file: every picture and font is packed in, so it opens anywhere without a server.
const MIME = { webp: 'image/webp', woff2: 'font/woff2' };
const data = (path) => `data:${MIME[path.split('.').pop()]};base64,${readFileSync(new URL(path, here)).toString('base64')}`;
writeFileSync(
  new URL('index.html', here),
  page.replace(/src="([^"]+\.webp)"/g, (_, path) => `src="${data(path)}"`).replace(/url\(([\w-]+\.(?:webp|woff2))\)/g, (_, path) => `url(${data(path)})`),
);
