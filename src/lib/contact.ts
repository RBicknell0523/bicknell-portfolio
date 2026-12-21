import { toASCII } from 'tr46';
import { ATTEMPT_FIELD, ATTEMPT_PATTERN, CONTACT_ERRORS, CONTACT_LIMITS, SPAM_FIELD, type ContactInput } from './contact-rules';

export { CONTACT_ERRORS, CONTACT_LIMITS, type ContactInput };

/*
  Contact form validation and message building (Phase 02 remediation, R10).
  Kept free of Next.js and Nodemailer imports so it can be tested without sending email.

  Rules:
  - JSON object with string name, email and message; all required after trimming.
  - Limits: name 100, email 254 (RFC 5321 path limit), message 5,000 characters.
  - No line breaks or other control characters in name or email, since both reach mail
    headers (subject and reply-to). The message may contain line breaks and tabs.
  - Email: RFC 5321 dot-atom local part (letters, digits and ! # $ % & ' * + / = ? ^ _ ` { | } ~ -,
    no leading, trailing or doubled dots, at most 64 characters) @ dot-separated domain labels
    (letters, digits, inner hyphens, at most 63 characters each) ending in an alphabetic or
    punycode top-level domain. Any punycode (xn--) label, in any case, must decode to a valid
    internationalised domain (UTS #46, checked with tr46 so every Node version agrees).
    Quoted local parts and IP-literal domains are not accepted: a documented subset for a
    portfolio contact form (Codex accepted this trade-off in the second re-review).
*/
/** Largest request body accepted, in bytes of the raw body (5,000 four-byte characters plus JSON fit). */
export const MAX_BODY_BYTES = 32 * 1024;

export type ContactValidation = { ok: true; value: ContactInput } | { ok: false; error: string };

const HEADER_UNSAFE = /[\u0000-\u001f\u007f]/;
const MESSAGE_UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const ATOM = "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+";
const LABEL = '[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?';
const TLD = '(?:[A-Za-z]{2,63}|[Xx][Nn]--[A-Za-z0-9-]{1,59})';
const EMAIL = new RegExp(`^(?=[^@]{1,64}@)${ATOM}(?:\\.${ATOM})*@(?:${LABEL}\\.)+${TLD}$`);

/**
 * True when every punycode label decodes to a valid internationalised domain name.
 * Uses tr46 rather than new URL() or domainToASCII(): the built-in parsers changed between Node
 * versions (24.14 rejects "site.xn--a", 24.22 accepts it), so the result depended on the runtime.
 */
function validPunycode(domain: string): boolean {
  if (!/(^|\.)xn--/i.test(domain)) return true;
  const ascii = toASCII(domain, {
    checkBidi: true,
    checkHyphens: true,
    checkJoiners: true,
    useSTD3ASCIIRules: true,
    verifyDNSLength: true,
  });
  return ascii === domain.toLowerCase();
}

function validEmail(email: string): boolean {
  return EMAIL.test(email) && validPunycode(email.slice(email.lastIndexOf('@') + 1));
}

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
  if (!validEmail(value.email)) return { ok: false, error: CONTACT_ERRORS.email };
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

/** True when the hidden spam field was filled in. Forms without the field (the current live site) pass. */
function looksLikeSpam(body: unknown): boolean {
  if (typeof body !== 'object' || body === null) return false;
  const value = (body as Record<string, unknown>)[SPAM_FIELD];
  return value !== undefined && value !== '';
}

/**
 * Attempt ids sent in the last 10 minutes (Phase 8E). Kept in memory: best effort. A serverless instance keeps it while it
 * stays warm, which covers a quick retry; a retry that reaches a fresh instance can still send twice. A shared store would
 * be needed for more, which a personal contact form doesn't justify.
 */
export function recentAttempts(ttlMs = 10 * 60_000, max = 500) {
  const sent = new Map<string, number>();
  return {
    has(id: string) {
      const at = sent.get(id);
      return at !== undefined && Date.now() - at < ttlMs;
    },
    add(id: string) {
      sent.set(id, Date.now());
      // Oldest first: expired ids go, and a flood can't grow it past `max`.
      for (const [old, at] of sent) {
        if (sent.size <= max && Date.now() - at < ttlMs) break;
        sent.delete(old);
      }
    },
  };
}
export type RecentAttempts = ReturnType<typeof recentAttempts>;

/** The attempt id: undefined when the form sent none (older pages), null when it isn't one. */
function readAttempt(body: unknown): string | undefined | null {
  if (typeof body !== 'object' || body === null) return undefined;
  const value = (body as Record<string, unknown>)[ATTEMPT_FIELD];
  if (value === undefined) return undefined;
  return typeof value === 'string' && ATTEMPT_PATTERN.test(value) ? value : null;
}

export type ContactResponse = { status: number; body: { success: true } | { error: string } };

/** Validates, then sends with the injected sender. Never exposes internal error details. */
export async function handleContact(body: unknown, mailbox: string | undefined, send: (mail: ContactMail) => Promise<unknown>, recent?: RecentAttempts): Promise<ContactResponse> {
  // Answers with an error, never a false "sent": if a browser filled the field for a real person, they find out.
  if (looksLikeSpam(body)) {
    console.warn('Contact: rejected, hidden field was filled in');
    return { status: 400, body: { error: CONTACT_ERRORS.invalid } };
  }
  const result = validateContact(body);
  if (!result.ok) return { status: 400, body: { error: result.error } };
  const attempt = readAttempt(body);
  if (attempt === null) return { status: 400, body: { error: CONTACT_ERRORS.invalid } };
  // Already sent: the visitor's earlier try got through, so this one is told so too.
  if (attempt && recent?.has(attempt)) return { status: 200, body: { success: true } };
  if (!mailbox) {
    console.error('Contact email error: mailbox is not configured');
    return { status: 500, body: { error: CONTACT_ERRORS.failed } };
  }
  try {
    await send(buildContactMail(result.value, mailbox));
    if (attempt) recent?.add(attempt);
    return { status: 200, body: { success: true } };
  } catch (err) {
    // Log the error type only: never message contents or credentials.
    const code = err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
    console.error('Contact email error:', err instanceof Error ? err.name : 'unknown', code);
    return { status: 500, body: { error: CONTACT_ERRORS.failed } };
  }
}
