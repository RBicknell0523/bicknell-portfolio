#!/usr/bin/env node
/*
  Repeated Lighthouse lab runs with medians (Phase 02 remediation evidence).
  Needs a production server already running (default http://127.0.0.1:3200) and CHROME_PATH
  pointing at a Chromium build. Lighthouse itself is fetched with npx (not a project dependency).

  Profiles:
    mobile          slow 4G and 4x CPU, simulated: loads fast, then estimates (Lighthouse and PageSpeed default)
    mobile-applied  the same limits actually applied while the page loads
    desktop         desktop preset, simulated
  Report both mobile figures: the simulation counts JavaScript the first paint doesn't wait for.

  Usage: node scripts/lighthouse-median.mjs [--runs 5] [--base http://127.0.0.1:3200] [--out dir]
           [--profiles mobile,mobile-applied,desktop] /design-system /
  Writes: <out>/summary.json, <out>/summary.md, and the median run's report as <page>-<profile>.json
*/
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv.splice(i, 2)[1] : fallback;
};
const runs = Number(opt('--runs', '5'));
const base = opt('--base', 'http://127.0.0.1:3200');
const out = opt('--out', 'docs/portfolio-2/evidence/lighthouse');
const profiles = opt('--profiles', 'mobile,mobile-applied,desktop').split(',');
// Accept 'design-system' or '/design-system' (Git Bash rewrites leading-slash arguments into paths).
const pages = (argv.length ? argv : ['/design-system', '/']).map((p) => '/' + p.replace(/^\/+/, ''));
if (!process.env.CHROME_PATH) {
  console.error('Set CHROME_PATH to a Chromium executable.');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\//, '').replace(/\W+/g, '-'));
const results = [];

for (const page of pages) {
  for (const preset of profiles) {
    const reports = [];
    for (let i = 0; i < runs; i++) {
      const file = join(tmpdir(), `lh-${slug(page)}-${preset}-${i}.json`);
      const args = ['-y', 'lighthouse@13.9.0', base + page, '--quiet', '--output=json', `--output-path=${file}`, // Quoted because npx needs a shell on Windows, which would split the flag list.
        '"--chrome-flags=--headless=new --no-first-run --disable-extensions"'];
      if (preset === 'desktop') args.push('--preset=desktop');
      if (preset === 'mobile-applied') args.push('--throttling-method=devtools');
      execFileSync('npx', args, { stdio: 'inherit', shell: process.platform === 'win32' });
      const r = JSON.parse(readFileSync(file, 'utf8'));
      rmSync(file);
      const score = (k) => Math.round((r.categories[k]?.score ?? 0) * 100);
      reports.push({
        raw: r,
        performance: score('performance'),
        accessibility: score('accessibility'),
        bestPractices: score('best-practices'),
        seo: score('seo'),
        lcp: r.audits['largest-contentful-paint'].numericValue,
        cls: r.audits['cumulative-layout-shift'].numericValue,
        tbt: r.audits['total-blocking-time'].numericValue,
        fcp: r.audits['first-contentful-paint'].numericValue,
      });
      process.stdout.write(`${page} ${preset} run ${i + 1}: perf ${reports.at(-1).performance}\n`);
    }
    const keys = ['performance', 'accessibility', 'bestPractices', 'seo', 'lcp', 'cls', 'tbt', 'fcp'];
    const med = Object.fromEntries(keys.map((k) => [k, median(reports.map((r) => r[k]))]));
    // Keep the run whose performance score is closest to the median as the representative report.
    const rep = reports.reduce((a, b) => (Math.abs(b.performance - med.performance) < Math.abs(a.performance - med.performance) ? b : a));
    writeFileSync(join(out, `${slug(page)}-${preset}.json`), JSON.stringify(rep.raw));
    const failing = Object.values(rep.raw.categories)
      .flatMap((c) => c.auditRefs.filter((a) => a.weight > 0).map((a) => rep.raw.audits[a.id]))
      .filter((a) => a.score !== null && a.score < 0.9)
      .map((a) => a.id);
    results.push({
      page,
      preset,
      runs,
      median: med,
      perRun: reports.map(({ raw, ...rest }) => rest),
      failingAudits: [...new Set(failing)],
      lighthouse: rep.raw.lighthouseVersion,
      chrome: rep.raw.environment?.hostUserAgent,
    });
  }
}

writeFileSync(join(out, 'summary.json'), JSON.stringify({ base, date: new Date().toISOString(), results }, null, 2));
const ms = (v) => `${(v / 1000).toFixed(2)} s`;
const md = [
  `# Lighthouse lab results (median of ${runs} runs)`,
  '',
  `Server: \`next start\` production build at ${base}. Lab data only, not field data. \`mobile\` and \`desktop\` use simulated throttling; \`mobile-applied\` really slows the load.`,
  '',
  '| Page | Preset | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Perf per run |',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...results.map((r) => `| \`${r.page}\` | ${r.preset} | ${r.median.performance} | ${r.median.accessibility} | ${r.median.bestPractices} | ${r.median.seo} | ${ms(r.median.lcp)} | ${r.median.cls.toFixed(3)} | ${Math.round(r.median.tbt)} ms | ${r.perRun.map((x) => x.performance).join(', ')} |`),
  '',
  ...results.map((r) => `- \`${r.page}\` ${r.preset}, audits below 0.9 in the median run: ${r.failingAudits.join(', ') || 'none'}`),
  '',
].join('\n');
writeFileSync(join(out, 'summary.md'), md);
console.log(md);
