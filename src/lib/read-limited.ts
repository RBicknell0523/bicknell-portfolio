/**
 * Reads a request body, but stops as soon as it passes `max` bytes (Phase 8E). Used by both endpoints that take a body
 * (api/contact, api/csp-report). `arrayBuffer()` would hold all of a huge body in memory before its size could be
 * checked: a declared Content-Length is checked first by the callers, but a body sent in chunks declares none.
 *
 * Returns the bytes, or null when the body is larger than `max`.
 */
export async function readLimited(req: Request, max: number): Promise<ArrayBuffer | null> {
  if (!req.body) return new ArrayBuffer(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return bytes.buffer;
}
