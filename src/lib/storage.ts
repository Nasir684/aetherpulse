// Local-first: everything in localStorage. No server DB in V1.
const KEY = "aetherpulse-v2";

export type Persisted = {
  galaxies: any[];
  messages: any[];
  memories: any[];
  missions: any[];
};

export function loadPersisted(): Persisted | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function savePersisted(data: Persisted) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
