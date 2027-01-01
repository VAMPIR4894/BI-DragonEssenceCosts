import { useEffect, useState, useSyncExternalStore } from 'react';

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

/* Shared numbers are only previewed: nothing is saved until the visitor chooses to keep them. */
export interface SharedPreview { keep: () => void; discard: () => void }
let preview: SharedPreview | null = null;
const listeners = new Set<() => void>();
const publish = (p: SharedPreview | null) => { preview = p; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useSharedPreview = (): SharedPreview | null => useSyncExternalStore(subscribe, () => preview);

const readRaw = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };

/** useState that mirrors to localStorage. `clean` validates saved, shared or imported data before it is used (undefined gives the defaults). */
export function usePersistentState<T>(key: string, clean: (raw: unknown) => T): [T, (v: T | ((p: T) => T)) => void] {
  const saved = (): T => {
    try { const raw = readRaw(key); if (raw) return clean(JSON.parse(raw)); } catch { /* fall through */ }
    return clean(undefined);
  };
  const [initial] = useState(() => {
    const shared = readShareHash();
    return shared === undefined
      ? { state: saved(), previewing: false }
      : { state: clean(shared), previewing: readRaw(key) !== null };
  });
  const [state, setState] = useState<T>(initial.state);
  const [previewing, setPreviewing] = useState(initial.previewing);

  useEffect(() => {
    // Drop the link from the address bar so a reload never re-applies it over later edits.
    if (readShareHash() !== undefined) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    const onHash = () => { if (readShareHash() !== undefined) window.location.reload(); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!previewing) return;
    publish({ keep: () => setPreviewing(false), discard: () => { setState(saved()); setPreviewing(false); } });
    return () => publish(null);
  }, [previewing]);

  useEffect(() => {
    if (previewing) return;
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  }, [key, state, previewing]);

  return [state, setState];
}
