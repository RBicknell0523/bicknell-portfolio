import { expect, test } from '@playwright/test';
import { readLimited } from '../../src/lib/read-limited';
import { reportLog } from '../../src/lib/report-log';

/* Phase 8E: the two endpoints stop reading a body once it is too large, and reports can't flood the log. */

/** A body that never ends, counting how much of it was read. */
function endless(chunk = 1024) {
  let pulled = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      pulled += chunk;
      controller.enqueue(new Uint8Array(chunk));
    },
  });
  return { request: new Request('http://localhost/', { method: 'POST', body, duplex: 'half' } as RequestInit), pulled: () => pulled };
}

test('a body within the limit is read whole', async () => {
  const text = JSON.stringify({ message: 'é'.repeat(100) });
  const raw = await readLimited(new Request('http://localhost/', { method: 'POST', body: text }), 1024);
  expect(new TextDecoder().decode(raw!)).toBe(text);
});

test('an endless body is abandoned just past the limit, not read to the end', async () => {
  const { request, pulled } = endless();
  expect(await readLimited(request, 16 * 1024)).toBeNull();
  expect(pulled()).toBeLessThan(64 * 1024);
});

test('a body exactly at the limit is accepted; one byte over is not', async () => {
  expect((await readLimited(new Request('http://localhost/', { method: 'POST', body: 'x'.repeat(100) }), 100))!.byteLength).toBe(100);
  expect(await readLimited(new Request('http://localhost/', { method: 'POST', body: 'x'.repeat(101) }), 100)).toBeNull();
});

test('reports: at most the limit each minute, then one line saying how many were skipped', () => {
  let now = 0;
  const lines: string[] = [];
  const log = reportLog({ max: 3, windowMs: 60_000, now: () => now, write: (line) => lines.push(line) });
  for (let i = 0; i < 10; i++) log(`report ${i}`);
  expect(lines).toEqual(['report 0', 'report 1', 'report 2']);
  now = 61_000;
  log('report 10');
  expect(lines.slice(3)).toEqual(['[csp-report] 7 more reports skipped in the last minute', 'report 10']);
});
