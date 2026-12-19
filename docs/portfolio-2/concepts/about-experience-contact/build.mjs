// Mockup only: About, Experience and Contact. Run: node docs/portfolio-2/concepts/about-experience-contact/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { about } from '../../../../src/content/about.ts';
import { roles, education, certificates } from '../../../../src/content/experience.ts';
import { contact } from '../../../../src/content/contact.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const uri = (buf, type) => `data:${type};base64,${buf.toString('base64')}`;
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const theme = (t) => ds.match(new RegExp(`\\[data-theme='${t}'\\] \\{\\n([\\s\\S]*?)\\n\\}`))[1];
const ribbon = (t) => `--ribbon:url(${uri(read(`../../../../public/images/ribbons/ribbon-${t}-1.webp`), 'image/webp')});`;
const portrait = uri(await sharp(read(`../../../../public${about.portrait.src}`)).resize(1086).webp({ quality: 82 }).toBuffer(), 'image/webp');
const site = read('../../../../src/content/site.ts').toString();
const lines = (id) => site.match(new RegExp(`id: '${id}', lines: \\[(.*?)\\]`))[1].match(/'((?:[^'\\]|\\.)*)'|"([^"]*)"/g).map((s) => s.slice(1, -1)).join('<br>');
const li = (items) => items.map((i) => `<li>${i}</li>`).join('');
const now = roles[0];
const facts = [['Current role', now.title], ['Organization', now.organization], ['Program', now.program], ['Dates', now.dates]];
const role = (r) => `<article class="stop"><p class="when">${r.dates}</p><i class="dot"></i><div class="what"><div><h3>${r.organization}</h3><p class="title">${r.title}</p>${r.program ? `<p class="soft">${r.program}</p>` : ''}<p class="soft body">${r.description}</p><ul class="focus">${li(r.focus)}</ul></div><dl class="figures">${r.figures.map((f) => `<div><dt>${f.label}</dt><dd>${f.value}</dd></div>`).join('')}</dl></div></article>`;
const f = contact.form;
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>About, Experience and Contact mockup</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:url(${uri(read('../projects/big-shoulders.woff2'), 'font/woff2')})}@font-face{font-family:Inter;font-weight:100 900;src:url(${uri(read('../projects/inter.woff2'), 'font/woff2')})}
[data-theme='dark']{${theme('dark')}${ribbon('dark')}}[data-theme='light']{${theme('light')}${ribbon('light')}}${read('mockup.css')}</style></head><body>
<button type="button" class="mode">Light or dark</button>
<section class="about" data-p><div class="photo"><img src="${portrait}" alt="${about.portrait.alt}"></div>
<div class="story"><h2>${lines('about')}</h2><p class="lead">${about.lead}</p>${about.paragraphs.map((p) => `<p class="soft">${p}</p>`).join('')}<p class="closing">${about.closing}</p></div>
<div class="now"><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><a href="#experience">See my experience</a></div></section>
<section class="exp" id="experience"><h2>${lines('experience')}</h2><div class="path"><span class="line"><b></b></span>${roles.map(role).join('')}
<article class="stop"><p class="when">${education.dates}</p><i class="dot"></i><div class="what"><div><h3>${education.title}</h3><p class="title">${education.school}</p><p class="soft">${education.program}</p><p class="soft body">${education.description}</p><ul class="focus"><li>${education.status}</li></ul></div><div class="certs">${certificates.map((c) => `<div><h4>${c.title}</h4><ul>${li(c.items)}</ul></div>`).join('')}</div></div></article></div></section>
<div class="between">Your five-step process stays here, unchanged</div>
<section class="contact" data-p><div class="copper"></div><div class="say"><h2>${lines('contact')}</h2><p class="lead">${contact.intro}</p><p class="soft">${contact.invitation}</p><h3>${contact.linksTitle}</h3><dl>${contact.links.map((l) => `<div><dt>${l.label}</dt><dd><a href="#contact">${l.text}</a></dd></div>`).join('')}</dl></div>
<form onsubmit="return false"><h3>${f.title}</h3><p class="soft">${f.note}</p><label>${f.name}<input autocomplete="off"></label><label>${f.email}<input type="email" autocomplete="off"></label><label>${f.message}<textarea rows="4"></textarea></label><button>${f.submit}</button></form></section>
<script>${read('mockup.js')}</script></body></html>`;
writeFileSync(new URL('index.html', here), page);
