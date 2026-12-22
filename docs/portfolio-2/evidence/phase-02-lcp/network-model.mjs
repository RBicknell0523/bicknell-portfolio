// Slow-4G model with TCP slow start: browser -> shaped TCP -> TLS/HTTP2 + Brotli -> next start (:3200).
// 150 ms RTT, 1.6 Mbps shared link, 10-packet initial window doubling per round trip, 4x CPU slowdown.
import http from 'node:http'; import http2 from 'node:http2'; import net from 'node:net'; import zlib from 'node:zlib';
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const dir = process.argv[2], label = process.argv[3], runs = Number(process.argv[4] ?? 9);
const { chromium } = createRequire(process.cwd() + '/package.json')('@playwright/test');
const RTT = 150, BPMS = 200, MSS = 1460;
const h2 = http2.createSecureServer({ key: readFileSync(dir + '/k.pem'), cert: readFileSync(dir + '/c.pem') }, (q, r) => {
  http.get({ port: 3200, host: '127.0.0.1', path: q.url, headers: { accept: q.headers.accept ?? '*/*', 'accept-encoding': 'identity' } }, (u) => {
    const b = []; u.on('data', (d) => b.push(d)); u.on('end', () => {
      let body = Buffer.concat(b); const h = { 'content-type': u.headers['content-type'] ?? 'application/octet-stream' };
      if (/text|javascript|json|svg/.test(h['content-type'])) { body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h['content-encoding'] = 'br'; }
      r.writeHead(u.statusCode, h); r.end(body);
    });
  });
});
await new Promise((ok) => h2.listen(0, '127.0.0.1', ok));
let linkFree = 0;
const shaper = net.createServer((c) => {
  const s = net.connect(h2.address().port, '127.0.0.1'); const t0 = performance.now() + RTT;
  let cwnd = 10 * MSS, inflight = 0; const q = [], up = [], down = [];
  c.on('data', (d) => (up.push(d), setTimeout(() => { const x = up.shift(); if (s.writable) s.write(x); }, Math.max(0, t0 - performance.now()) + RTT / 2)));
  const pump = () => { while (q.length && inflight + q[0].length <= cwnd) {
    const d = q.shift(), now = performance.now(); inflight += d.length; linkFree = Math.max(now, linkFree) + d.length / BPMS; const at = linkFree - now + RTT / 2;
    down.push(d); setTimeout(() => { const x = down.shift(); if (c.writable) c.write(x); }, at); setTimeout(() => { inflight -= d.length; cwnd += d.length; pump(); }, at + RTT / 2); } };
  s.on('data', (d) => { for (let i = 0; i < d.length; i += MSS) q.push(d.subarray(i, i + MSS)); pump(); });
  for (const [a, b] of [[c, s], [s, c]]) { a.on('error', () => b.destroy()); a.on('close', () => b.destroy()); }
});
await new Promise((ok) => shaper.listen(0, '127.0.0.1', ok));
const med = (x) => Math.round([...x].sort((a, b) => a - b)[x.length >> 1]);
for (const path of ['/design-system', '/']) {
  const L = [], F = [];
  for (let i = 0; i < runs; i++) {
    const br = await chromium.launch({ args: ['--ignore-certificate-errors', '--disable-quic'] });
    const p = await (await br.newContext({ ignoreHTTPSErrors: true, viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true })).newPage();
    await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(`https://127.0.0.1:${shaper.address().port}${path}`, { waitUntil: 'networkidle' });
    const m = await p.evaluate(() => new Promise((ok) => new PerformanceObserver((l) => ok({ lcp: l.getEntries().at(-1).startTime, fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime })).observe({ type: 'largest-contentful-paint', buffered: true })));
    L.push(m.lcp); F.push(m.fcp); await br.close();
  }
  const html = Buffer.from(await (await fetch('http://127.0.0.1:3200' + path)).arrayBuffer());
  console.log(`${label.padEnd(8)} ${path.padEnd(15)} LCP ${med(L)} ms [${Math.round(Math.min(...L))}-${Math.round(Math.max(...L))}]  FCP ${med(F)} ms | HTML raw ${html.length} gzip ${zlib.gzipSync(html).length} brotli ${zlib.brotliCompressSync(html, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length}`);
}
process.exit(0);
