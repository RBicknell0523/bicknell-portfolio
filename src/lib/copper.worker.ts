/*
  The copper drawn in a worker (Phase 07). Setting up graphics froze the page for 250 to 425 ms;
  here it happens beside the page. The page sends the canvas, then only what changed (copper-ribbons.ts).
*/
import { CONTEXT, startEngine, type Engine, type State } from './copper-engine';

export type ToWorker =
  | ({ type: 'start'; canvas: OffscreenCanvas; small: boolean } & State)
  | { type: 'update'; patch: Partial<State> };
export type FromWorker = { type: 'alive' } | { type: 'ready'; ok: boolean };

// Typed by hand: the project's TypeScript setup has the page's types, not the worker's.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
  postMessage: (message: FromWorker) => void;
  copper?: Engine;
};
const send = (message: FromWorker) => scope.postMessage(message);

scope.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  if (data.type === 'start') {
    const { canvas, ...options } = data;
    const gl = canvas.getContext('webgl', CONTEXT) as WebGLRenderingContext | null;
    if (!gl) return send({ type: 'ready', ok: false });
    // Kept on the worker so tests can read what it draws (Playwright reaches workers too). A reference, nothing more.
    scope.copper = startEngine(canvas, gl, { ...options, onFrame: undefined, onReady: (ok) => send({ type: 'ready', ok }) });
  } else {
    scope.copper?.update(data.patch);
  }
};
// The page ends it with terminate(), which also frees the graphics memory.
send({ type: 'alive' });
