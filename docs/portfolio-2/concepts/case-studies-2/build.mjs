// Mockups only: the other four case studies. Run: node docs/portfolio-2/concepts/case-studies-2/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { projects, work } from '../../../../src/content/projects.ts';
const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here));
const ds = read('../../../../src/styles/design-system.css').toString().replace(/\r/g, '');
const theme = (t) => ds.match(new RegExp(`\\[data-theme='${t}'\\] \\{\\n([\\s\\S]*?)\\n\\}`))[1];
const li = (items) => items.map((i) => `<li>${i}</li>`).join('');
const text = (p, title) => p.caseStudy.details.find((d) => d.title === title).text;
const site = (f) => `../../../../public/images/projects/${f}.webp`;
const n = (i) => `<span class="n" aria-hidden="true">${i + 1}</span>`;
const pair = (items) => `<div class="pair">${items.map(([t, d, more = '']) => `<div><h3>${t}</h3><p>${d}</p>${more}</div>`).join('')}</div>`;
const switcher = (label, items) => `<div class="switch" role="group" aria-label="${label}">${items.map(([v, t], i) => `<button type="button" data-v="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const compare = (label, a, b, altA, altB, attr = '') => `<div ${attr}><div class="cmp"><img src="${b}" alt="${altB}"><img class="over" src="${a}" alt="${altA}"><input type="range" min="0" max="100" value="50" aria-label="${label}"><span class="bar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/></svg></span></div></div>`;

const lms = (p) => {
  const shot = { student: 'A sample student profile on a phone: the public Showcase switch, what visitors see, and the Add project button.', queue: 'The staff review queue on a phone: a sample project with Approve and Send back with a note.', class: "A class page on a phone: its approved projects, and a note that the class isn't shown yet." };
  const img = (s, on = '') => `<img src="shots/lms-${s}.webp" alt="${shot[s]}" data-s="${s}" class="${on}">`;
  const steps = [['st', 'student', 'Student', 'Share a project', text(p, 'Student Showcase')], ['sf', 'queue', 'Staff', 'Review it', text(p, 'Staff review')], ['sf', 'class', 'Staff', 'Show the class', "Visitors see approved projects once the class is shown and the student's page is on."]];
  const lesson = [['open', 'Still open', 'The lesson says when the class ended, and how long it stays open.', 'A finished lesson on a phone: the class ended June 1, and the lessons stay open until June 1, 2027.'], ['closed', 'Closed', 'The page says when the lessons closed, and links to the grades.', 'A closed lesson on a phone: it was open until August 30, 2026, and grades are kept on the courses page.']];
  return `<section class="tone kind"><h2>One project, two sides</h2><div class="walk"><div class="stage"><div class="duo"><div class="screen phone light st"><div>${img('student', 'on')}</div></div><div class="screen phone light sf"><div>${img('queue', 'on')}${img('class')}</div></div></div></div>
<ol class="steps">${steps.map(([who, s, name, t, d]) => `<li class="step" data-who="${who}" data-screen="${s}"><span class="who">${name}</span><h3>${t}</h3><p class="soft">${d}</p><div class="screen phone light">${img(s)}</div></li>`).join('')}</ol></div></section>
<section class="plain kind"><div class="after"><div><h2>After the course ends</h2><p class="soft" style="margin-top:1.25rem;max-width:32rem;font-size:1.125rem">A school chooses how long students can open finished lessons.</p>${switcher('Lesson state', lesson)}${lesson.map(([v, , d], i) => `<p data-for="${v}" ${i ? 'hidden' : ''} style="margin-top:1rem;max-width:30rem;font-weight:500">${d}</p>`).join('')}<p class="note">${p.caseStudy.note}</p></div>
<div class="screen phone light">${lesson.map(([v, , , alt], i) => `<img src="shots/lms-${v}.webp" alt="${alt}" data-for="${v}" ${i ? 'hidden' : ''}>`).join('')}</div></div></section>`;
};

const ll7 = (p) => `<section class="tone kind"><h2>From concept to live site</h2><p class="soft">${text(p, 'The concept')}</p>${switcher('Section to compare', [['process', 'Process'], ['story', 'Story']])}
${compare('Show more of the concept or the live site', 'shots/concept-process.webp', 'shots/live-process.webp', 'Concept: three steps along a rising line, under "Your plan starts with a conversation".', 'Live site: the same three steps and rising line, now ending in the outline of a house.', 'data-for="process"')}
${compare('Show more of the concept or the live site', 'shots/concept-story.webp', 'shots/live-story.webp', "Concept: the founders' story on the left, their portraits and biographies on the right.", 'Live site: the same story and layout in the final colors and lettering.', 'data-for="story" hidden')}
<p class="ends"><span>My concept</span><span>Live site</span></p></section>
<section class="plain kind"><h2>${p.caseStudy.detailsTitle}</h2>${pair([['The video section', text(p, 'The video section')], ['Fixes from testing', 'Found by Lighthouse and code review.', `<ul class="list">${li(['Phone links', 'Search engine files', 'Security headers', 'Headings', 'Mobile speed'])}</ul>`]])}</section>`;

const horde = (p) => {
  const alts = { 'dark-horde': p.image.alt, 'dark-horde-crafts': p.caseStudy.gallery[0].alt, 'dark-horde-report': p.caseStudy.gallery[1].alt };
  const areas = `<dl class="areas">${p.features.map((f) => `<div><dt>${f.name}</dt><dd>${f.detail}</dd></div>`).join('')}</dl>`;
  const steps = [['dark-horde', 'whole', 'One window', text(p, 'One window for the guild'), ''], ['dark-horde', 'menu', 'Six areas, one menu', '', areas], ['dark-horde-crafts', 'ask', 'Ask a crafter', 'Request opens a craft order with the recipe filled in. Nothing is ordered until the member places it.', ''], ['dark-horde-report', 'report', 'Report a problem', text(p, 'Problem reports inside the game'), '']];
  const ship = [['Propose', 'A change is proposed for review.'], ['Test', 'Automated tests run on it.'], ['Package', 'The download is built and checked the same way every time.'], ['Release', 'Each version has a changelog. Members see what changed after they update.']];
  return `<section class="tone kind"><h2>The guild in one window</h2><div class="walk wideleft"><div class="stage"><div class="screen cam">${Object.entries(alts).map(([s, a], i) => `<img src="${site(s)}" alt="${a}" data-s="${s}" data-cam="whole" class="${i ? '' : 'on'}">`).join('')}</div></div>
<ol class="steps">${steps.map(([s, cam, t, d, more]) => `<li class="step" data-screen="${s}" data-cam="${cam}"><h3>${t}</h3>${d ? `<p class="soft">${d}</p>` : ''}${more}<div class="screen cam"><img src="${site(s)}" alt="${alts[s]}" data-cam="${cam}"></div></li>`).join('')}</ol></div><p class="note">${p.caseStudy.note}</p></section>
<section class="plain kind"><h2>How a change reaches the guild</h2><ol class="line">${ship.map(([t, d], i) => `<li>${n(i)}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>`;
};

const self = (p) => {
  const deck = [['a', 'Cinematic editorial', 'Large lettering and trails of light'], ['b', 'Architectural engineering', 'A visible grid and a contour drawing'], ['c', 'Sculptural minimalism', 'One copper shape and quiet type'], ['d', 'Editorial engineering', 'The first direction with parts of the second, in deeper black and more metallic copper', 'Chosen'], ['', 'Today', 'New wording, and copper that fills the screen']];
  return `<section class="tone kind"><h2>How the design got here</h2><p class="soft">I compared several working prototypes, chose one, then kept refining it.</p>
<ol class="deck">${deck.map(([k, t, d, mark], i) => `<li style="--i:${i}"><div class="card"><div class="say"><h3>${t}</h3><p class="soft">${d}</p>${mark ? `<p class="chosen">${mark}</p>` : ''}</div><img src="shots/${k ? `design-${k}` : 'pf-dark'}.webp" width="1440" height="900" alt="${t}: the homepage in this direction."></div></li>`).join('')}</ol></section>
<section class="plain kind"><h2>Two themes, one system</h2><p class="soft">${text(p, 'Two themes, one system')}</p>${compare('Show more of the dark or the light theme', 'shots/pf-dark.webp', 'shots/pf-light.webp', 'The homepage in its dark theme.', 'The same homepage in its light theme.')}<p class="ends"><span>Dark</span><span>Light</span></p></section>
<section class="tone kind"><h2>Built to be used</h2>${pair([['Text before effects', text(p, 'Text before effects')], ['Tested in three browsers', text(p, 'Tested in three browsers')]])}</section>`;
};

const pages = { 'era-lms': [lms], 'legacy-leaders-7': [ll7, '', 'shots/ll7-phone.webp'], 'dark-horde': [horde], 'portfolio-2': [self, 'shots/pf-dark.webp', 'shots/pf-phone.webp'] };
const short = { 'era-lms': 'LMS', 'legacy-leaders-7': 'LL7', 'dark-horde': 'Dark Horde', 'portfolio-2': 'Portfolio' };
for (const [id, [body, main, phone]] of Object.entries(pages)) {
  const p = projects.find((x) => x.id === id), c = p.caseStudy, next = projects[(projects.indexOf(p) + 1) % projects.length];
  const links = [...(p.link ? [p.link] : []), ...(c.links ?? [])];
  const facts = [['Type', c.type], ['Built with', `<ul>${li([...c.tools, work.aiLabel])}</ul>`], ['Status', c.status]];
  writeFileSync(new URL(`${id}.html`, here), `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${p.title} case study mockup</title>
<style>@font-face{font-family:'Big Shoulders';font-weight:100 900;src:url(../projects/big-shoulders.woff2)}@font-face{font-family:Inter;font-weight:100 900;src:url(../projects/inter.woff2)}
[data-theme='dark']{${theme('dark')}}[data-theme='light']{${theme('light')}}${read('mockup.css')}</style></head><body>
<nav class="pages" aria-label="Mockups">${Object.keys(pages).map((k) => `<a href="${k}.html" ${k === id ? 'aria-current="page"' : ''}>${short[k]}</a>`).join('')}</nav><button type="button" class="mode">Light or dark</button>
<main><section class="open" style="overflow:visible"><a class="back" href="#top">All projects</a><div class="head"><h1>${p.title}</h1><div><p class="lead">${p.description}</p>${links.length ? `<p class="links">${links.map((l) => `<a href="${l.href}">${l.label}</a>`).join('')}</p>` : ''}</div></div>
<div class="track"><div class="pin"><div class="screen wide"><img src="${main || site(p.image.src.match(/([^/]+)\.webp/)[1])}" width="1600" height="1000" alt="${p.image.alt}"></div>${phone ? `<div class="screen tall"><img src="${phone}" width="780" height="1688" alt="The same homepage on a phone."></div>` : ''}</div></div></section>
<section class="brief"><div class="part"><h2>${work.partTitle}</h2><ul>${li(p.part)}</ul></div><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
${body(p)}
<a class="next" href="${pages[next.id] ? `${next.id}.html` : '../case-study/index.html'}"><span>Next project</span><b>${next.title}</b></a></main>
<script>${read('mockup.js')}</script></body></html>`);
}
