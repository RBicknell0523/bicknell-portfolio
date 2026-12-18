/*
  Storage access that never throws. Browsers can block localStorage and sessionStorage
  independently (privacy settings, sandboxed frames), and access then throws SecurityError.
  Writes are mirrored in memory, so a choice still holds for the rest of the page view.
*/
export type StorageKind = 'localStorage' | 'sessionStorage';

const memory = new Map<string, string>();

export function readStorage(kind: StorageKind, key: string): string | null {
  const remembered = memory.get(`${kind}:${key}`);
  if (remembered !== undefined) return remembered;
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(kind: StorageKind, key: string, value: string) {
  memory.set(`${kind}:${key}`, value);
  try {
    window[kind].setItem(key, value);
  } catch {
    /* blocked or full: the in-memory copy covers this page view */
  }
}
