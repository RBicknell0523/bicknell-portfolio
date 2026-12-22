import { expect, test } from '@playwright/test';
import nodemailer from 'nodemailer';
import { buildContactMail, CONTACT_ERRORS, CONTACT_LIMITS, handleContact, recentAttempts, validateContact, type ContactMail } from '../../src/lib/contact';
import { ATTEMPT_FIELD, checkContactFields, FIELD_ERRORS, SPAM_FIELD } from '../../src/lib/contact-rules';

/*
  Node-only tests for contact validation (R10). No network: sends go to a fake sender or to
  Nodemailer's jsonTransport, which builds the message without connecting to any server.
*/
const valid = { name: 'Jordan A. Rivera', email: 'jordan@example.com', message: 'Hello\nI would like to talk about a project.' };
const MAILBOX = 'owner@example.com';

test.describe('contact validation', () => {
  test('accepts a valid message and trims fields', () => {
    const r = validateContact({ name: '  Jordan  ', email: ' jordan@example.com ', message: ' Hi ' });
    expect(r).toEqual({ ok: true, value: { name: 'Jordan', email: 'jordan@example.com', message: 'Hi' } });
  });

  for (const [label, body] of [
    ['null body', null],
    ['array body', [valid]],
    ['string body', 'hello'],
    ['number name', { ...valid, name: 42 }],
    ['object email', { ...valid, email: { a: 1 } }],
    ['array message', { ...valid, message: ['a'] }],
  ] as const) {
    test(`rejects ${label} as invalid`, () => expect(validateContact(body)).toEqual({ ok: false, error: CONTACT_ERRORS.invalid }));
  }

  for (const field of ['name', 'email', 'message'] as const) {
    test(`requires ${field}`, () => {
      expect(validateContact({ ...valid, [field]: '   ' })).toEqual({ ok: false, error: CONTACT_ERRORS.required });
      const missing: Record<string, string> = { ...valid };
      delete missing[field];
      expect(validateContact(missing)).toEqual({ ok: false, error: CONTACT_ERRORS.required });
    });

    test(`enforces the ${field} length limit`, () => {
      const limit = CONTACT_LIMITS[field];
      // A structurally valid 254-character address: 64-character local part, 63-character labels.
      const longEmail = `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(57)}.com`;
      const atLimit = field === 'email' ? longEmail : 'a'.repeat(limit);
      expect(validateContact({ ...valid, [field]: atLimit }).ok).toBe(true);
      expect(validateContact({ ...valid, [field]: atLimit + 'a' })).toEqual({ ok: false, error: CONTACT_ERRORS.tooLong });
    });
  }

  for (const good of ["o'brien@example.com", 'first.last+tag@sub.example.co.uk', 'x_y-z@example.io', 'jo@xn--bcher-kva.example', 'JO@EXAMPLE.COM', 'a@site.XN--P1AI', 'a@site.xn--p1ai', 'a@XN--BCHER-KVA.example']) {
    test(`accepts email "${good}"`, () => expect(validateContact({ ...valid, email: good }).ok).toBe(true));
  }

  for (const bad of [
    'jordan', 'jordan@', '@example.com', 'jordan@example', 'jo rdan@example.com', 'a<b>@example.com', '"x"@example.com', 'jordan@example.c',
    // Codex re-review cases: consecutive, leading or trailing dots and invalid domain punctuation.
    'jo@example..com', 'jo@.example.com', 'jo@example.com.', 'jo..x@example.com', '.jo@example.com', 'jo.@example.com',
    'jo@-example.com', 'jo@example-.com', 'jo@exa_mple.com', 'jo@exa!mple.com', `${'a'.repeat(65)}@example.com`,
    // Second re-review: invalid punycode and trailing hyphens.
    'a@site.xn--x-', 'a@site.xn-----', 'a@site.xn--a', 'a@xn--a.example', 'a@site.XN--X-',
  ]) {
    test(`rejects email "${bad}"`, () => expect(validateContact({ ...valid, email: bad })).toEqual({ ok: false, error: CONTACT_ERRORS.email }));
  }

  for (const [field, value] of [
    ['name', 'Jordan\r\nBcc: victim@example.com'],
    ['name', 'Jordan\nX'],
    ['email', 'jordan@example.com\nBcc: victim@example.com'],
    ['email', 'jordan@example.com\u0000'],
    ['message', 'Hi\u0007'],
  ] as const) {
    test(`rejects control characters in ${field} (${JSON.stringify(value).slice(0, 24)})`, () =>
      expect(validateContact({ ...valid, [field]: value })).toEqual({ ok: false, error: CONTACT_ERRORS.characters }));
  }

  test('allows line breaks and tabs in the message', () => expect(validateContact({ ...valid, message: 'a\r\nb\tc' }).ok).toBe(true));
});

test.describe('contact message', () => {
  test('escapes HTML and keeps user input out of From', () => {
    const mail = buildContactMail({ name: '<b>Jo</b> & "x"', email: 'jo@example.com', message: '<script>alert(1)</script>' }, MAILBOX);
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).toContain('&lt;b&gt;Jo&lt;/b&gt; &amp; &quot;x&quot;');
    expect(mail.from).toEqual({ name: 'Portfolio Contact', address: MAILBOX });
    expect(mail.to).toBe(MAILBOX);
  });

  test('builds safe headers through Nodemailer without sending (jsonTransport)', async () => {
    const transport = nodemailer.createTransport({ jsonTransport: true });
    const mail = buildContactMail({ ...valid, name: 'Jordan Rivera' }, MAILBOX);
    const info = await transport.sendMail(mail);
    const msg = JSON.parse(info.message as unknown as string);
    expect(msg.subject).toBe('Portfolio message from Jordan Rivera');
    expect(msg.replyTo).toEqual([{ address: 'jordan@example.com', name: '' }]);
    expect(msg.to).toEqual([{ address: MAILBOX, name: '' }]);
    expect(info.envelope).toEqual({ from: MAILBOX, to: [MAILBOX] });
  });
});

test.describe('contact handler', () => {
  test('sends one email for valid input and returns 200', async () => {
    const sent: ContactMail[] = [];
    const r = await handleContact(valid, MAILBOX, async (m) => sent.push(m));
    expect(r).toEqual({ status: 200, body: { success: true } });
    expect(sent).toHaveLength(1);
    expect(sent[0].replyTo).toBe(valid.email);
  });

  test('returns 400 and sends nothing for invalid input', async () => {
    let calls = 0;
    const r = await handleContact({ ...valid, email: 'nope' }, MAILBOX, async () => calls++);
    expect(r.status).toBe(400);
    expect(calls).toBe(0);
  });

  test('hidden spam field: filled in means an error and no email, empty means it is sent (C6)', async () => {
    let calls = 0;
    const send = async () => calls++;
    for (const filled of ['Cheap offers', ' ', 1, ['x']]) {
      const r = await handleContact({ ...valid, [SPAM_FIELD]: filled }, MAILBOX, send);
      expect(r).toEqual({ status: 400, body: { error: CONTACT_ERRORS.invalid } });
    }
    expect(calls).toBe(0);
    expect((await handleContact({ ...valid, [SPAM_FIELD]: '' }, MAILBOX, send)).status).toBe(200);
    expect(calls).toBe(1);
  });

  test('hides transport errors behind a generic 500', async () => {
    const r = await handleContact(valid, MAILBOX, async () => {
      throw Object.assign(new Error('535 auth failed for owner@example.com with secret'), { code: 'EAUTH' });
    });
    expect(r).toEqual({ status: 500, body: { error: CONTACT_ERRORS.failed } });
    expect(JSON.stringify(r)).not.toContain('auth failed');
  });

  // Phase 8E: a retry after "couldn't confirm" carries the same attempt id, and is not sent twice.
  test('an attempt already sent is answered as sent, without a second email', async () => {
    const recent = recentAttempts();
    let calls = 0;
    const body = { ...valid, [ATTEMPT_FIELD]: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d' };
    expect(await handleContact(body, MAILBOX, async () => calls++, recent)).toEqual({ status: 200, body: { success: true } });
    expect(await handleContact(body, MAILBOX, async () => calls++, recent)).toEqual({ status: 200, body: { success: true } });
    expect(calls).toBe(1);
    expect((await handleContact({ ...body, [ATTEMPT_FIELD]: 'another-attempt-0001' }, MAILBOX, async () => calls++, recent)).status).toBe(200);
    expect(calls).toBe(2);
  });

  test('an attempt that failed to send can be sent on retry', async () => {
    const recent = recentAttempts();
    const body = { ...valid, [ATTEMPT_FIELD]: 'retry-after-failure-01' };
    expect((await handleContact(body, MAILBOX, async () => { throw new Error('down'); }, recent)).status).toBe(500);
    let calls = 0;
    expect((await handleContact(body, MAILBOX, async () => calls++, recent)).status).toBe(200);
    expect(calls).toBe(1);
  });

  test('a malformed attempt id is an invalid request', async () => {
    for (const bad of [1, 'short', 'x'.repeat(65), 'has space in it', ['list']]) {
      expect(await handleContact({ ...valid, [ATTEMPT_FIELD]: bad }, MAILBOX, async () => 0, recentAttempts())).toEqual({ status: 400, body: { error: CONTACT_ERRORS.invalid } });
    }
  });

  test('returns a generic 500 when the mailbox is not configured', async () => {
    let calls = 0;
    const r = await handleContact(valid, undefined, async () => calls++);
    expect(r).toEqual({ status: 500, body: { error: CONTACT_ERRORS.failed } });
    expect(calls).toBe(0);
  });
});

test.describe('form checks match the server (Phase 03 C2)', () => {
  const at = (field: 'name' | 'message', length: number) => ({ ...valid, [field]: 'x'.repeat(length) });
  for (const field of ['name', 'message'] as const) {
    test(`${field}: same limit in the form and on the server`, () => {
      const max = CONTACT_LIMITS[field];
      expect(checkContactFields(at(field, max))).toEqual({});
      expect(validateContact(at(field, max)).ok).toBe(true);
      expect(checkContactFields(at(field, max + 1))).toEqual({ [field]: FIELD_ERRORS[field].long });
      expect(validateContact(at(field, max + 1))).toEqual({ ok: false, error: CONTACT_ERRORS.tooLong });
    });
  }

  test('the form never blocks an email the server accepts', () => {
    for (const email of ['a@b.co', 'first.last+tag@sub.example.com', "o'brien@example.org", `${'a'.repeat(64)}@example.com`, 'x@xn--bcher-kva.example']) {
      expect(validateContact({ ...valid, email }).ok, email).toBe(true);
      expect(checkContactFields({ ...valid, email }), email).toEqual({});
    }
  });

  test('blank fields are caught before sending', () => {
    expect(Object.keys(checkContactFields({ name: ' ', email: '', message: '\n' }))).toEqual(['name', 'email', 'message']);
  });
});
