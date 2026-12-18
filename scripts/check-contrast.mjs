#!/usr/bin/env node
/*
  Static WCAG contrast check for the Portfolio 2.0 design system (Phase 02 remediation, R8).
  Dependency-free. Reads the real token values from src/styles/design-system.css (no copied
  palette), resolves var() references per theme, samples every gradient densely, and fails
  with a readable table when any pair is below its threshold or a token cannot be resolved.

  Thresholds (WCAG 2.2): 4.5 normal text, 3 large text, 3 non-text (control borders, focus).
  Also verifies the no-JavaScript light fallback block matches the light theme block exactly.
  Run: npm run check:contrast   (also part of npm run lint)
*/
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CSS_PATH = fileURLToPath(new URL('../src/styles/design-system.css', import.meta.url));
const css = readFileSync(CSS_PATH, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const failures = [];
const rows = [];
const fail = (msg) => failures.push(msg);

/** Body of the first rule whose selector text matches exactly (whitespace-insensitive). */
function block(selector) {
  const norm = (s) => s.replace(/\s+/g, '');
  const want = norm(selector);
  const re = /([^{}]+)\{([^{}]*)\}/g;
  // The captured prelude can include earlier at-rule statements ending in ';', so keep the tail.
  for (let m; (m = re.exec(css)); ) if (norm(m[1].split(';').pop()) === want) return m[2];
  fail(`Could not find the CSS block for selector: ${selector}`);
  return '';
}

function declarations(body) {
  const out = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

const derived = declarations(block(':root, [data-theme]'));
const themes = {
  dark: declarations(block(":root, [data-theme='dark']")),
  light: declarations(block("[data-theme='light']")),
};
const fallback = declarations(block(':root:not([data-theme])'));

// No-JS light fallback must equal the light theme block.
for (const [k, v] of Object.entries(themes.light)) if (fallback[k] !== v) fail(`No-JS light fallback differs for ${k}: "${fallback[k]}" vs "${v}"`);
for (const k of Object.keys(fallback)) if (!(k in themes.light)) fail(`No-JS light fallback has extra token ${k}`);

function resolve(theme, value, seen = new Set()) {
  return value.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (seen.has(name)) {
      fail(`${theme}: circular var(${name})`);
      return '';
    }
    const raw = themes[theme][name] ?? derived[name];
    if (raw === undefined) {
      fail(`${theme}: unresolved var(${name})`);
      return '';
    }
    return resolve(theme, raw, new Set([...seen, name]));
  });
}

function parseColor(str, where) {
  const s = str.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  fail(`${where}: cannot parse colour "${str}"`);
  return null;
}

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

function color(theme, token) {
  const raw = themes[theme][token] ?? derived[token];
  if (raw === undefined) {
    fail(`${theme}: token ${token} is not defined`);
    return null;
  }
  return parseColor(resolve(theme, raw), `${theme} ${token}`);
}

/** Every colour along a linear-gradient, sampled at 0.25% steps (sRGB interpolation, as browsers do). */
function gradientSamples(theme, token) {
  const raw = resolve(theme, themes[theme][token] ?? derived[token] ?? '');
  const inner = raw.match(/linear-gradient\((.*)\)$/s);
  if (!inner) {
    fail(`${theme}: ${token} is not a linear-gradient`);
    return [];
  }
  const parts = inner[1].split(/,(?![^(]*\))/).map((p) => p.trim()).filter((p) => !/deg$|^to /.test(p));
  const stops = parts.map((p) => {
    const m = p.match(/^(.*?)\s+([\d.]+)%$/);
    if (!m) fail(`${theme}: ${token} stop without a position: "${p}"`);
    return { c: parseColor(m ? m[1] : p, `${theme} ${token}`), at: m ? Number(m[2]) : 0 };
  });
  if (stops.some((s) => !s.c)) return [];
  const out = [];
  for (let t = 0; t <= 100; t += 0.25) {
    const i = Math.max(0, stops.findIndex((s) => s.at >= t) - 1);
    const [a, b] = [stops[i], stops[Math.min(i + 1, stops.length - 1)]];
    const f = b.at === a.at ? 0 : Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at)));
    out.push(a.c.map((v, k) => v + (b.c[k] - v) * f));
  }
  return out;
}

function check(theme, label, fg, bg, min) {
  if (!fg || !bg) return;
  const r = ratio(fg, bg);
  rows.push({ theme, label, value: `${hex(fg)} on ${hex(bg)}`, ratio: r, min });
  if (r < min) fail(`${theme}: ${label} is ${r.toFixed(2)}:1, needs ${min}:1 (${hex(fg)} on ${hex(bg)})`);
}

function checkGradient(theme, label, token, against, min) {
  const samples = gradientSamples(theme, token);
  if (!samples.length || !against) return;
  let worst = { r: Infinity, c: null };
  for (const c of samples) {
    const r = ratio(c, against);
    if (r < worst.r) worst = { r, c };
  }
  rows.push({ theme, label, value: `worst ${hex(worst.c)} vs ${hex(against)} (${samples.length} samples)`, ratio: worst.r, min });
  if (worst.r < min) fail(`${theme}: ${label} drops to ${worst.r.toFixed(2)}:1 at ${hex(worst.c)}, needs ${min}:1`);
}

for (const theme of Object.keys(themes)) {
  const c = (t) => color(theme, t);
  const surfaces = { background: c('--background'), card: c('--card'), muted: c('--muted'), sunk: c('--sunk') };
  for (const [name, bg] of Object.entries(surfaces)) {
    check(theme, `text on ${name}`, c('--foreground'), bg, 4.5);
    check(theme, `secondary text on ${name}`, c('--muted-foreground'), bg, 4.5);
  }
  for (const name of ['background', 'card', 'sunk']) {
    const bg = surfaces[name];
    check(theme, `copper text on ${name}`, c('--primary'), bg, 4.5);
    check(theme, `copper hover text on ${name}`, c('--primary-hover'), bg, 4.5);
    check(theme, `status text on ${name}`, c('--status'), bg, 4.5);
    check(theme, `destructive text on ${name}`, c('--destructive'), bg, 4.5);
    check(theme, `control border on ${name}`, c('--input'), bg, 3);
    check(theme, `focus ring on ${name}`, c('--ring'), bg, 3);
    checkGradient(theme, `metal display text on ${name} (large only)`, '--metal', bg, 3);
  }
  check(theme, 'label on solid copper button', c('--primary-foreground'), c('--primary'), 4.5);
  check(theme, 'label on destructive fill', c('--destructive-foreground'), c('--destructive'), 4.5);
  checkGradient(theme, 'label on copper metal button', '--metal-button', c('--primary-foreground'), 4.5);
}

const pad = (s, n) => String(s).padEnd(n);
console.log(`Design-system contrast (${CSS_PATH.split(/[\\/]/).slice(-3).join('/')})\n`);
console.log(pad('Theme', 7) + pad('Pair', 46) + pad('Ratio', 9) + pad('Min', 6) + 'Colours');
for (const r of rows) console.log(pad(r.theme, 7) + pad(r.label, 46) + pad(r.ratio.toFixed(2), 9) + pad(r.min, 6) + r.value + (r.ratio < r.min ? '   FAIL' : ''));

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nAll ${rows.length} checks pass, and the no-JS light fallback matches the light theme.`);
