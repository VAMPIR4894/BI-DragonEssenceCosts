import { useEffect, useState } from 'react';

/** A #s=... share link carries the whole saved state as base64url JSON. */
export function readShareHash(): unknown {
  const m = window.location.hash.match(/^#s=([A-Za-z0-9_-]+)$/);
  if (!m) return undefined;
  try { const b = m[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(atob(b + '='.repeat((4 - (b.length % 4)) % 4))); } catch { return undefined; }
}
export function makeShareUrl(state: unknown): string {
  const s = btoa(JSON.stringify(state)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return window.location.origin + window.location.pathname + '#s=' + s;
}

/** useState that mirrors to localStorage. `clean` validates saved, shared or imported data before it is used (undefined gives the defaults). */
export function usePersistentState<T>(key: string, clean: (raw: unknown) => T): [T, (v: T | ((p: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    const shared = readShareHash();
    if (shared !== undefined) return clean(shared);
    try { const raw = localStorage.getItem(key); if (raw) return clean(JSON.parse(raw)); } catch { /* fall through */ }
    return clean(undefined);
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* storage full or blocked */ } }, [key, state]);
  return [state, setState];
}
