// Mockup only: writes index.html from the site's own capabilities content. Run: node docs/portfolio-2/concepts/capabilities/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { capabilities as c, diagramLabels as L } from '../../../../src/content/capabilities.ts';
import { projects } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const dark = ds.match(/\[data-theme='dark'\] \{\n([\s\S]*?)\n\}/)[1];
const light = ds.match(/\n\[data-theme='light'\] \{\n([\s\S]*?)\n\}/)[1];

/* A copper ribbon is many strands laid side by side. Their spread passes through zero at every stop, so the ribbon
   pinches and turns over there, like the hero's. Places are in a 1000 x 1000 square that stretches to fit. */
const STRANDS = 64;
const hermite = (p, i, t) => {
  const at = (k) => p[Math.max(0, Math.min(p.length - 1, k))];
  const m = (k) => [0, 1].map((a) => (at(k + 1)[a] - at(k - 1)[a]) / 2);
  const [t2, t3, m0, m1] = [t * t, t ** 3, m(i), m(i + 1)];
  return [0, 1].map((a) => (2 * t3 - 3 * t2 + 1) * at(i)[a] + (t3 - 2 * t2 + t) * m0[a] + (-2 * t3 + 3 * t2) * at(i + 1)[a] + (t3 - t2) * m1[a]);
};
// Brushed metal across the width: dark edge, copper, one bright band, copper, dark, thin lit rim.
const tone = (s) => Math.min(1, 0.1 + 0.95 * Math.exp(-(((s - 0.36) / 0.13) ** 2)) + 0.34 * Math.exp(-(((s - 0.74) / 0.16) ** 2)) + (s > 0.965 ? 0.75 : 0));
const colour = (v) => (v < 0.5 ? `color-mix(in oklab,var(--r-mid) ${Math.round(v * 200)}%,var(--r-lo))` : `color-mix(in oklab,var(--r-hi) ${Math.round((v - 0.5) * 200)}%,var(--r-mid))`);
/** points: the stops in order. width: spread at the widest. aspect: how much wider than tall the picture is drawn. */
function ribbon(points, width, aspect, bow = 0, across = 1) {
  const line = [];
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < 18; k++) {
    // Sweeps to alternating sides between stops, so the line stays smooth through each one.
    const [x, y] = hermite(points, i, k / 18);
    const off = bow * (i % 2 ? 1 : -1) * Math.sin((Math.PI * k) / 18);
    line.push(across ? [x, y + off, i + k / 18] : [x + off, y, i + k / 18]);
  }
  line.push([...points.at(-1), points.length - 1]);
  const spread = line.map(([x, y, at], k) => {
    const [a, b] = [line[Math.max(0, k - 1)], line[Math.min(line.length - 1, k + 1)]];
    const [dx, dy] = [(b[0] - a[0]) * aspect, b[1] - a[1]];
    const len = Math.hypot(dx, dy) || 1;
    // Uneven swell: wide soon after one stop, late before the next, like a ribbon turning toward you.
    const i = Math.floor(at);
    const u = at - i;
    const w = width * (i % 2 ? -0.82 : 1.1) * Math.sin(Math.PI * (i % 2 ? u ** 1.35 : u ** 0.72));
    return [x, y, (-dy / len) * w / aspect, (dx / len) * w];
  });
  return Array.from({ length: STRANDS }, (_, n) => {
    const s = n / (STRANDS - 1);
    const d = spread.map(([x, y, nx, ny], k) => `${k ? 'L' : 'M'}${(x + nx * (s - 0.5)).toFixed(1)} ${(y + ny * (s - 0.5)).toFixed(1)}`).join('');
    return `<path d="${d}" stroke="${colour(tone(s))}"/>`;
  }).join('');
}
const LAYOUTS = {
  wide: {
    aspect: 2.75,
    nodes: { browser: [140, 345], ui: [380, 345], api: [620, 345], database: [860, 345], deploy: [620, 735], repository: [860, 735] },
    main: [[-110, 345], [140, 345], [380, 345], [620, 345], [860, 345]],
    release: [[1110, 735], [860, 735], [620, 735], [380, 345]],
    width: 250, releaseWidth: 165, bow: 52, releaseBow: -55,
    wires: { request: [260, 130], fetch: [500, 130], query: [740, 130], push: [740, 845], deploy: [455, 730] },
    light: [165, 420],
  },
  tall: {
    aspect: 0.62,
    nodes: { browser: [150, 90], ui: [150, 345], api: [150, 600], database: [150, 855], deploy: [800, 480], repository: [800, 735] },
    main: [[150, -165], [150, 90], [150, 345], [150, 600], [150, 855]],
    release: [[800, 735], [800, 480], [150, 345]],
    width: 105, releaseWidth: 85, bow: 10, releaseBow: -14, across: 0,
    wires: { request: [330, 217], fetch: [330, 472], query: [330, 727], push: [670, 655], deploy: [640, 340] },
    light: [330, 175],
  },
};
function diagram(name) {
  const l = LAYOUTS[name];
  const copper = `<g fill="none" stroke-linejoin="round" class="strands">${ribbon(l.release, l.releaseWidth, l.aspect, l.releaseBow, l.across)}${ribbon(l.main, l.width, l.aspect, l.bow, l.across)}</g>`;
  return `<div class="diagram ${name}" role="img" aria-label="${c.diagramTitle}"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><g id="cu-${name}">${copper}</g>
<radialGradient id="pool-${name}"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="lit-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">${Object.entries(l.nodes).map(([id, [x, y]]) => `<ellipse data-n="${id}" cx="${x}" cy="${y}" rx="${l.light[0]}" ry="${l.light[1]}" fill="url(#pool-${name})"/>`).join('')}</mask></defs>
<use href="#cu-${name}" class="rest"/><g mask="url(#lit-${name})"><use href="#cu-${name}"/></g></svg>
${Object.entries(l.wires).map(([t, [x, y]]) => `<span class="wire" style="left:${x / 10}%;top:${y / 10}%">${t}</span>`).join('')}
${Object.entries(l.nodes).map(([id, [x, y]]) => `<div class="node ${['deploy', 'repository'].includes(id) ? 'low' : ''}" data-n="${id}" style="left:${x / 10}%;top:${y / 10}%"><i></i><p><b>${L[id].name}</b><span>${L[id].detail}</span></p></div>`).join('')}${name === 'wide' ? '<div class="now"><span data-parts></span><p data-now></p><small>' + c.hint + '<br>' + c.diagramNote + '</small></div>' : ''}</div>`;
}
const title = (id) => projects.find((p) => p.id === id).title;
const areas = c.areas.map((a, i) => `<li data-area="${i}"><h3><span>${a.name}</span><button type="button" data-pick="${i}">${a.name}</button></h3><p>${a.description}</p>
<ul class="tools">${a.tools.map((t) => `<li>${t}</li>`).join('')}</ul><h4>${c.examplesTitle}</h4><ul class="ex">${a.examples.map((e) => `<li><a href="#">${title(e.project)}</a><span>${e.detail}</span></li>`).join('')}</ul></li>`).join('');
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Capabilities mockup</title>
<style>[data-theme='dark']{${dark}}[data-theme='light']{${light}}${read('mockup.css')}</style></head><body>
<div class="bar"><span>Capabilities mockup</span><button type="button" onclick="const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'">Switch light or dark</button></div>
<section><header class="head"><h2>The tools<br>behind the work.</h2><p>${c.intro}</p></header>
<p class="hint">${c.hint}</p>
<div class="picks">${c.areas.map((a, i) => `<button type="button" data-pick="${i}">${a.name}</button>`).join('')}</div>
${diagram('wide')}${diagram('tall')}
<p class="note">${c.diagramNote}</p>
<ul class="areas">${areas}</ul></section>
<script>const names=${JSON.stringify(c.areas.map((a) => [a.name, a.covers.map((n) => L[n].name).join('\n')]))};const covers=${JSON.stringify(c.areas.map((a) => a.covers))};
const pick=(i)=>{document.querySelector('[data-now]').textContent=names[i][1];document.querySelector('[data-parts]').textContent=names[i][0];document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick==i));document.querySelectorAll('[data-area]').forEach(a=>a.toggleAttribute('data-on',a.dataset.area==i));document.querySelectorAll('[data-n]').forEach(n=>n.toggleAttribute('data-on',covers[i].includes(n.dataset.n)))};
document.addEventListener('click',e=>{const t=e.target.closest('[data-pick]')||(!e.target.closest('a')&&e.target.closest('[data-area]'));if(t)pick(+(t.dataset.pick??t.dataset.area))});pick(0)</script></body></html>`;
// One self-contained file: the fonts are packed in, so it opens anywhere without a server.
writeFileSync(new URL('index.html', here), page.replace(/url\(([^)]+\.woff2)\)/g, (_, p) => `url(data:font/woff2;base64,${read(p).toString('base64')})`));
