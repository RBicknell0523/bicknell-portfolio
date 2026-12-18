/*
  Contact form validation and message building (Phase 02 remediation, R10).
  Kept free of Next.js and Nodemailer imports so it can be tested without sending email.

  Rules:
  - JSON object with string name, email and message; all required after trimming.
  - Limits: name 100, email 254 (RFC 5321 path limit), message 5,000 characters.
  - No line breaks or other control characters in name or email, since both reach mail
    headers (subject and reply-to). The message may contain line breaks and tabs.
  - Email must look like local@domain.tld (no spaces, angle brackets or quotes).
*/
export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 } as const;
/** Largest request body accepted before parsing (generous for 5,000 characters of UTF-8 plus JSON). */
export const MAX_BODY_BYTES = 32 * 1024;

export type ContactInput = { name: string; email: string; message: string };
export type ContactValidation = { ok: true; value: ContactInput } | { ok: false; error: string };

// eslint-disable-next-line no-control-regex
const HEADER_UNSAFE = /[\u0000-\u001f\u007f]/;
// eslint-disable-next-line no-control-regex
const MESSAGE_UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const EMAIL = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"'.]{2,}$/;

export const CONTACT_ERRORS = {
  invalid: 'Invalid request.',
  required: 'All fields are required.',
  tooLong: 'One or more fields are too long.',
  email: 'Please enter a valid email address.',
  characters: 'Name and email cannot contain line breaks or control characters.',
  failed: 'Failed to send message. Please try again.',
} as const;

export function validateContact(body: unknown): ContactValidation {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { ok: false, error: CONTACT_ERRORS.invalid };
  const fields = body as Record<string, unknown>;
  const read = (key: 'name' | 'email' | 'message') => fields[key];
  if (!(['name', 'email', 'message'] as const).every((k) => read(k) === undefined || typeof read(k) === 'string')) return { ok: false, error: CONTACT_ERRORS.invalid };
  const text = (key: 'name' | 'email' | 'message') => ((read(key) as string | undefined) ?? '').trim();

  const value = { name: text('name'), email: text('email'), message: text('message') };
  if (!value.name || !value.email || !value.message) return { ok: false, error: CONTACT_ERRORS.required };
  if (value.name.length > CONTACT_LIMITS.name || value.email.length > CONTACT_LIMITS.email || value.message.length > CONTACT_LIMITS.message) {
    return { ok: false, error: CONTACT_ERRORS.tooLong };
  }
  if (HEADER_UNSAFE.test(value.name) || HEADER_UNSAFE.test(value.email) || MESSAGE_UNSAFE.test(value.message)) {
    return { ok: false, error: CONTACT_ERRORS.characters };
  }
  if (!EMAIL.test(value.email)) return { ok: false, error: CONTACT_ERRORS.email };
  return { ok: true, value };
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export type ContactMail = {
  from: { name: string; address: string };
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
};

/** Builds the notification email. `mailbox` is the site owner's address (from GMAIL_USER). */
export function buildContactMail(input: ContactInput, mailbox: string): ContactMail {
  return {
    from: { name: 'Portfolio Contact', address: mailbox },
    to: mailbox,
    replyTo: input.email,
    subject: `Portfolio message from ${input.name}`,
    text: `Name: ${input.name}\nEmail: ${input.email}\n\n${input.message}`,
    html: [
      `<p><strong>Name:</strong> ${escapeHtml(input.name)}</p>`,
      `<p><strong>Email:</strong> ${escapeHtml(input.email)}</p>`,
      '<p><strong>Message:</strong></p>',
      `<p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>`,
    ].join('\n'),
  };
}

export type ContactResponse = { status: number; body: { success: true } | { error: string } };

/** Validates, then sends with the injected sender. Never exposes internal error details. */
export async function handleContact(body: unknown, mailbox: string | undefined, send: (mail: ContactMail) => Promise<unknown>): Promise<ContactResponse> {
  const result = validateContact(body);
  if (!result.ok) return { status: 400, body: { error: result.error } };
  if (!mailbox) {
    console.error('Contact email error: mailbox is not configured');
    return { status: 500, body: { error: CONTACT_ERRORS.failed } };
  }
  try {
    await send(buildContactMail(result.value, mailbox));
    return { status: 200, body: { success: true } };
  } catch (err) {
    // Log the error type only: never message contents or credentials.
    const code = err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
    console.error('Contact email error:', err instanceof Error ? err.name : 'unknown', code);
    return { status: 500, body: { error: CONTACT_ERRORS.failed } };
  }
}
