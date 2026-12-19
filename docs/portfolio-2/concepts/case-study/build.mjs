// Mockup only: the Liquid Mirror case study. Run: node docs/portfolio-2/concepts/case-study/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { projects, work } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const font = (f) => `url(data:font/woff2;base64,${read(`../projects/${f}.woff2`).toString('base64')})`;
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const theme = (t) => ds.match(new RegExp(`\\[data-theme='${t}'\\] \\{\\n([\\s\\S]*?)\\n\\}`))[1];
const p = projects[0], c = p.caseStudy, next = projects[1];
const text = (title) => c.details.find((d) => d.title === title).text;
const li = (items) => items.map((i) => `<li>${i}</li>`).join('');
const shots = {
  details: 'The Signature Wash details on a phone: what it includes, and a price for each of three vehicle sizes.',
  cart: 'The booking cart on a phone: Sedan chosen, one Signature Wash, a $90 total, and a note about the $15 deposit.',
  weekday: 'The calendar on a phone with a Wednesday chosen. Two times are offered: 5:00 PM and 6:00 PM.',
  weekend: 'The calendar on a phone with a Saturday chosen. Nine times are offered, from 8:00 AM to 4:00 PM.',
  confirm: 'The calendar on a phone with Saturday at 10:00 AM chosen and the Confirm Booking button ready.',
};
const img = (s, extra = '') => `<img src="shots/${s}.webp" width="780" height="1688" alt="${shots[s]}" ${extra}>`;
// Words in steps 1 and 2 are new, taken from what the real screens show. The rest is the current case study.
const steps = [
  ['Pick a service', 'Each service says what it includes, with a price for every vehicle size.', 'details'],
  ['See the total', 'The cart adds everything up for that vehicle. It shows the deposit before the customer picks a time.', 'cart'],
  ['Choose a time', 'The calendar only offers times the business works.', 'weekday'],
  ["Pay on Square's own page", text("Payment on Square's own page"), 'confirm'],
];
const days = '<div class="days" role="group" aria-label="Kind of day"><button type="button" data-d="weekday">Weekday</button><button type="button" data-d="weekend">Weekend</button></div><p class="hours" aria-live="polite"></p>';
const facts = [['Type', c.type], ['Built with', `<ul>${li(c.tools)}</ul>`], ['Process', work.aiLabel], ['Status', c.status]];
const page = `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Liquid Mirror case study mockup</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:${font('big-shoulders')}}@font-face{font-family:Inter;font-weight:100 900;src:${font('inter')}}
[data-theme='dark']{${theme('dark')}}[data-theme='light']{${theme('light')}}${read('mockup.css')}</style></head><body>
<button type="button" class="mode">Light or dark</button>
<main><section class="open"><a class="back" href="#top">All projects</a><div class="head"><h1>${p.title}</h1><div><p class="lead">${p.description}</p><p class="links"><a href="${p.link.href}">${p.link.label}</a><a href="${c.links[0].href}">${c.links[0].label}</a></p></div></div>
<div class="show"><div class="screen wide"><img src="shots/desktop.webp" width="2400" height="1500" alt="${p.image.alt}"></div><div class="screen tall"><img src="shots/home.webp" width="780" height="1688" alt="The same homepage on a phone."></div></div></section>
<section class="brief"><div class="part"><h2>${work.partTitle}</h2><ul>${li(p.part)}</ul></div><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
<section class="booking"><h2>One booking, start to finish</h2><div class="walk"><div class="stage"><div class="screen phone"><div>${Object.keys(shots).map((s) => img(s, `data-s="${s}"`)).join('')}</div></div></div>
<ol class="steps">${steps.map(([t, d, s], i) => `<li class="step"><span class="n" aria-hidden="true">${i + 1}</span><h3>${t}</h3><p class="soft">${d}</p>${i === 2 ? days : ''}<div class="screen phone">${img(s, i === 2 ? 'data-day' : '')}</div></li>`).join('')}</ol></div></section>
<section class="behind"><h2>Behind the booking</h2><dl>${['Inquiries in a spreadsheet', 'Tests for the parts that matter'].map((t) => `<div><dt>${t}</dt><dd>${text(t)}</dd></div>`).join('')}</dl></section>
<a class="next" href="#top"><span>Next project</span><b>${next.title}</b></a></main>
<script>${read('mockup.js')}</script></body></html>`;
writeFileSync(new URL('index.html', here), page);
