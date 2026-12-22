/*
  Storage access that never throws. Browsers can block localStorage and sessionStorage
  independently (privacy settings, sandboxed frames), and access then throws SecurityError.
  A write that fails is kept in memory, so a choice still holds for the rest of the page view.
  Only a failed write is kept: otherwise storage is read, so a page restored by Back sees a choice
  made on another page since.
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
  try {
    window[kind].setItem(key, value);
    memory.delete(`${kind}:${key}`);
  } catch {
    /* blocked or full: the in-memory copy covers this page view */
    memory.set(`${kind}:${key}`, value);
  }
}
