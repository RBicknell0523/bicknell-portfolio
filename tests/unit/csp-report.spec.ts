import { expect, test } from '@playwright/test';
import type { NextRequest } from 'next/server';
import { POST } from '../../src/app/api/csp-report/route';

/* Phase 07 review: only real reports reach the server log. Junk used to add empty lines that would hide them. */
const logged = async (body: unknown) => {
  const lines: string[] = [];
  const real = console.warn;
  console.warn = (line: string) => lines.push(line);
  try {
    const request = new Request('http://localhost/api/csp-report', { method: 'POST', body: JSON.stringify(body) });
    expect((await POST(request as NextRequest)).status).toBe(204);
  } finally {
    console.warn = real;
  }
  return lines;
};

test('reports in both formats are logged, without query strings', async () => {
  const line = '[csp-report] script-src-elem blocked https://example.com/a.js on https://site.test/page';
  const [blocked, page] = ['https://example.com/a.js?token=1', 'https://site.test/page?q=2'];
  expect(await logged({ 'csp-report': { 'effective-directive': 'script-src-elem', 'blocked-uri': blocked, 'document-uri': page } })).toEqual([line]);
  expect(await logged([{ type: 'csp-violation', body: { effectiveDirective: 'script-src-elem', blockedURL: blocked, documentURL: page } }])).toEqual([line]);
  // Older browsers send the rule with its value.
  expect(await logged({ 'csp-report': { 'violated-directive': "img-src 'self' data:", 'blocked-uri': 'inline', 'document-uri': page } })).toEqual(['[csp-report] img-src blocked inline on https://site.test/page']);
});

test('junk is not logged, and does not stop the real report after it', async () => {
  for (const junk of [{}, [], null, 'text', 5, { 'csp-report': {} }, { 'csp-report': null }, { 'csp-report': { 'effective-directive': '\n[csp-report] fake' } }]) expect(await logged(junk), JSON.stringify(junk)).toEqual([]);
  const good = { type: 'csp-violation', body: { effectiveDirective: 'img-src', blockedURL: 'data', documentURL: 'https://site.test/' } };
  expect(await logged([{ type: 'csp-violation' }, good])).toHaveLength(1);
});
