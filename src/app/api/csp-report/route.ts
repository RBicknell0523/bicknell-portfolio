import { NextRequest } from 'next/server';
import { readLimited } from '@/lib/read-limited';
import { reportLog } from '@/lib/report-log';

/*
  Receives content policy reports (next.config.js, report-only in Phase 07) and writes one short line to the server log:
  the rule, what it would have blocked, and the page's path. No visitor details, no query strings. Anything large or
  malformed is ignored. Bodies are read only up to the limit, and at most 20 lines a minute are written (Phase 8E).
*/
const MAX_BYTES = 16_384;
const log = reportLog();

const short = (value: unknown) => {
  if (typeof value !== 'string') return '-';
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.slice(0, 200);
  } catch {
    return value.replace(/[^\w:.-]/g, '').slice(0, 60); // 'inline', 'eval', 'data'
  }
};

type Body = Record<string, unknown>;

/** The rule's name ('script-src'), or null when there is none: then it isn't a report. Older browsers add its value. */
const ruleOf = (r: Body | null | undefined) => {
  const named = r?.['effective-directive'] ?? r?.effectiveDirective ?? r?.['violated-directive'];
  return typeof named === 'string' ? (/^[a-z][a-z-]{2,40}(?=\s|$)/.exec(named.trim())?.[0] ?? null) : null;
};

export async function POST(req: NextRequest) {
  const none = new Response(null, { status: 204 });
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return none;
  try {
    const raw = await readLimited(req, MAX_BYTES);
    if (!raw) return none;
    const parsed: unknown = JSON.parse(new TextDecoder().decode(raw));
    // report-uri sends { 'csp-report': {...} }; report-to sends [{ type, body: {...} }].
    const reports: Body[] = Array.isArray(parsed)
      ? parsed.filter((r) => r?.type === 'csp-violation').map((r) => r.body as Body)
      : [((parsed as Body)?.['csp-report'] ?? {}) as Body];
    for (const r of reports.slice(0, 5)) {
      const rule = ruleOf(r);
      if (!rule) continue; // Junk would hide the real reports.
      log(`[csp-report] ${rule} blocked ${short(r['blocked-uri'] ?? r.blockedURL)} on ${short(r['document-uri'] ?? r.documentURL)}`);
    }
  } catch {
    // Not a report.
  }
  return none;
}
