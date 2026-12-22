type Options = { max?: number; windowMs?: number; now?: () => number; write?: (line: string) => void };

/**
 * Writes content policy report lines, at most `max` each minute (Phase 8E). Anyone can post fake reports, and a flood
 * would bury the real ones and fill the log. Past the limit, lines are counted, not written, and one line says how many
 * were skipped. Kept per server instance: enough to stop a flood filling the log, not an exact global count.
 */
export function reportLog({ max = 20, windowMs = 60_000, now = Date.now, write = (line) => console.warn(line) }: Options = {}) {
  let start = -Infinity;
  let written = 0;
  let skipped = 0;
  return (line: string) => {
    const at = now();
    if (at - start >= windowMs) {
      if (skipped) write(`[csp-report] ${skipped} more reports skipped in the last minute`);
      start = at;
      written = skipped = 0;
    }
    if (written < max) {
      written++;
      write(line);
    } else skipped++;
  };
}
