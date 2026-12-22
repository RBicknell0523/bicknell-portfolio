import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { CONTACT_ERRORS, handleContact, MAX_BODY_BYTES, recentAttempts } from '@/lib/contact';
import { readLimited } from '@/lib/read-limited';

/*
  Contact form endpoint. Validation and message building live in src/lib/contact.ts.
  Rate limiting is not done here: an in-memory limiter is unreliable on Vercel's serverless
  instances. It belongs in the Vercel Firewall (docs/portfolio-2/phase-08.md, Stage 8E).
*/

/** Kept while this instance stays warm: a quick retry of a message just sent isn't sent twice. */
const recent = recentAttempts();
/**
 * Gmail is given 10 seconds to answer and 15 to go quiet mid-send, well inside the form's 30-second wait, so a stall is
 * reported as "not sent" rather than left unconfirmed. Nodemailer's defaults are minutes long.
 */
const MAIL_TIMEOUTS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 };

export async function POST(req: NextRequest) {
  // Browsers mark posts from other sites' pages. Tools that send no such mark get the same checks as everyone.
  if (req.headers.get('sec-fetch-site') === 'cross-site') return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 403 });
  // The media type alone, before any parameters such as charset, must be exactly JSON.
  const mediaType = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 415 });

  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 413 });

  let body: unknown;
  try {
    // Measure the raw bytes (not string length) so multibyte text counts correctly. Reading stops past the limit.
    const raw = await readLimited(req, MAX_BODY_BYTES);
    if (!raw) return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 413 });
    body = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 400 });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    ...MAIL_TIMEOUTS,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const result = await handleContact(body, process.env.GMAIL_USER, (mail) => transporter.sendMail(mail), recent);
  return NextResponse.json(result.body, { status: result.status });
}
