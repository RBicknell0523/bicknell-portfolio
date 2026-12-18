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

  test('header injection in name returns 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, name: 'Jordan\r\nBcc: victim@example.com' }));
    expect(res.status()).toBe(400);
  });

  test('invalid email returns 400', async ({ request }) => {
    const res = await post(request, JSON.stringify({ ...ok, email: 'not-an-email' }));
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Please enter a valid email address.' });
  });
});
