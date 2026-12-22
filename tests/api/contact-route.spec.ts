import { expect, test } from '@playwright/test';

/*
  HTTP checks for /api/contact against the production build. Every payload here fails
  validation before any email could be sent, so the real mailbox is never contacted.
  The valid-input path is covered in tests/unit/contact.spec.ts with a fake sender.
*/
const post = (request: import('@playwright/test').APIRequestContext, data: string, headers: Record<string, string> = {}) =>
  request.post('/api/contact', { data, headers: { 'content-type': 'application/json', ...headers } });

const ok = { name: 'Jordan A. Rivera', email: 'jordan@example.com', message: 'Hello' };

test.describe('contact route', () => {
  // Phase 8E: only this site's own pages may post, and only JSON.
  test('a post the browser marks as from another site returns 403', async ({ request }) => {
    const res = await post(request, JSON.stringify(ok), { 'sec-fetch-site': 'cross-site' });
    expect(res.status()).toBe(403);
    expect(await res.json()).toEqual({ error: 'Invalid request.' });
  });

  test('a body that is not JSON returns 415', async ({ request }) => {
    const res = await request.post('/api/contact', { data: 'name=Jordan', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    expect(res.status()).toBe(415);
  });

  // Codex audit P2-01: only the JSON media type itself, with or without parameters. An empty object fails validation, so nothing is sent.
  for (const type of ['application/json-patch+json', 'application/json.foo', 'application/jsonx', 'text/plain', 'text/plain; x=application/json']) {
    test(`content type "${type}" returns 415`, async ({ request }) => {
      expect((await post(request, '{}', { 'content-type': type })).status()).toBe(415);
    });
  }
  for (const type of ['application/json', 'application/json; charset=utf-8', 'Application/JSON ; charset=UTF-8']) {
    test(`content type "${type}" reaches validation`, async ({ request }) => {
      expect((await post(request, '{}', { 'content-type': type })).status()).toBe(400);
    });
  }

  test('malformed JSON returns 400 with a generic message', async ({ request }) => {
    const res = await post(request, '{"name": "Jordan", ');
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid request.' });
  });

  test('non-object JSON returns 400', async ({ request }) => {
    expect((await post(request, '"hello"')).status()).toBe(400);
    expect((await post(request, 'null')).status()).toBe(400);
  });

  test('wrong field types return 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, name: 123 }));
    expect(res.status()).toBe(400);
  });

  test('missing fields return 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ name: 'Jordan' }));
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'All fields are required.' });
  });

  test('oversized message returns 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, message: 'a'.repeat(5001) }));
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'One or more fields are too long.' });
  });

  test('oversized body returns 413 before parsing', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, message: 'a'.repeat(40_000) }));
    expect(res.status()).toBe(413);
  });

  test('body limit counts bytes, not characters, even without Content-Length', async ({ baseURL }) => {
    // 17,000 two-byte characters: about 17 KB of characters but 34 KB of UTF-8, over the 32 KB limit.
    // Sent as a stream so there is no Content-Length header and the route must measure the body.
    const payload = new TextEncoder().encode(JSON.stringify({ ...ok, message: '\u00e9'.repeat(17_000) }));
    const body = new ReadableStream({
      start(controller) {
        for (let i = 0; i < payload.length; i += 8192) controller.enqueue(payload.slice(i, i + 8192));
        controller.close();
      },
    });
    const res = await fetch(`${baseURL}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' });
    expect(res.status).toBe(413);
  });

  test('header injection in name returns 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, name: 'Jordan\r\nBcc: victim@example.com' }));
    expect(res.status()).toBe(400);
  });

  test('a filled spam field is rejected before anything else (C6)', async ({ request }) => {
    // The email is invalid too, so nothing could be sent even if the spam check failed.
    const res = await post(request, JSON.stringify({ ...ok, email: 'not-an-email', subject: 'Cheap offers' }));
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid request.' });
  });

  test('invalid email returns 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, email: 'not-an-email' }));
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Please enter a valid email address.' });
  });
});
