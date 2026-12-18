import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { CONTACT_ERRORS, handleContact, MAX_BODY_BYTES } from '@/lib/contact';

/*
  Contact form endpoint. Validation and message building live in src/lib/contact.ts.
  Rate limiting is not done here: an in-memory limiter is unreliable on Vercel's serverless
  instances. See docs/portfolio-2/phase-02-remediation-report.md (R10) for the options.
*/
export async function POST(req: NextRequest) {
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 413 });

  let body: unknown;
  try {
    // Measure the raw bytes (not string length) so multibyte text counts correctly.
    const raw = await req.arrayBuffer();
    if (raw.byteLength > MAX_BODY_BYTES) return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 413 });
    body = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return NextResponse.json({ error: CONTACT_ERRORS.invalid }, { status: 400 });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const result = await handleContact(body, process.env.GMAIL_USER, (mail) => transporter.sendMail(mail));
  return NextResponse.json(result.body, { status: result.status });
}
