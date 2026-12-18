// Alternating main-thread comparison: long-task blocking time at 4x CPU slowdown, both builds under the same machine load.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/package.json')('@playwright/test');
const pairs = Number(process.argv[2]), med = (x) => Math.round([...x].sort((a, b) => a - b)[x.length >> 1]);
for (const path of ['/design-system', '/']) {
  const out = { separate: [], inlined: [] };
  for (let i = 0; i < pairs; i++) for (const [name, port] of i % 2 ? [['separate', 3201], ['inlined', 3202]] : [['inlined', 3202], ['separate', 3201]]) {
    const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 823 } });
    await p.addInitScript(() => { window.__t = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__t += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true }); });
    await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'load' }); await p.waitForTimeout(1500);
    out[name].push(await p.evaluate(() => window.__t)); await b.close();
  }
  for (const n of ['separate', 'inlined']) console.log(path.padEnd(15), n.padEnd(9), 'blocking median', med(out[n]), 'ms  all', out[n].map(Math.round).sort((a, b) => a - b).join(' '));
}
