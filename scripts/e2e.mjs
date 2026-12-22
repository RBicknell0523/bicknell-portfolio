#!/usr/bin/env node
/*
  Full browser regression run (Phase 02 remediation). Dependency-free.
    1. Build with ENABLE_DESIGN_PREVIEW=1 and run every spec except @flag-off.
    2. Rebuild without the flag and run only the @flag-off isolation specs.
  Extra arguments are passed to `playwright test` (for example --project=chromium).
  Never sends email: contact tests use a fake transport.
*/
import { spawnSync } from 'node:child_process';

const extra = process.argv.slice(2);
const shell = process.platform === 'win32';

function run(cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell, env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const skipBuild = extra.includes('--no-build');
const args = extra.filter((a) => a !== '--no-build');

if (!skipBuild) run('npx', ['next', 'build'], { ENABLE_DESIGN_PREVIEW: '1' });
run('npx', ['playwright', 'test', '--grep-invert', '@flag-off', ...args]);

if (!skipBuild) {
  run('npx', ['next', 'build'], { ENABLE_DESIGN_PREVIEW: '' });
  // Path filters belong to step 1; the flag-off step always runs every @flag-off spec.
  run('npx', ['playwright', 'test', '--grep', '@flag-off', ...args.filter((a) => a.startsWith('-'))]);
}
