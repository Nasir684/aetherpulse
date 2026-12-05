// src/lib/redis.ts — In-memory fallback, no @upstash/redis needed
// Same API as Upstash so your other files don't need to change.

const store = new Map<string, { value: string; expiresAt?: number }>();

function isExpired(entry?: { value: string; expiresAt?: number }) {
  if (!entry) return true;
  if (entry.expiresAt && Date.now() > entry.expiresAt) return true;
  return false;
}

export const redis = {
  async get<T = string>(key: string): Promise<T | null> {
    const entry = store.get(key);
    if (isExpired(entry)) {
      if (entry) store.delete(key);
      return null;
    }
    try {
      return JSON.parse(entry!.value) as T;
    } catch {
      return entry!.value as unknown as T;
    }
  },
  async set(key: string, value: unknown, opts?: { ex?: number; px?: number }) {
    const str = typeof value === "string" ? value : JSON.stringify(value);
    let expiresAt: number | undefined;
    if (opts?.ex) expiresAt = Date.now() + opts.ex * 1000;
    if (opts?.px) expiresAt = Date.now() + opts.px;
    store.set(key, { value: str, expiresAt });
    return "OK";
  },
  async del(...keys: string[]) {
    let n = 0;
    for (const k of keys) if (store.delete(k)) n++;
    return n;
  },
  async incr(key: string) {
    const cur = parseInt((await this.get(key) as any) || "0", 10) || 0;
    const next = cur + 1;
    await this.set(key, String(next));
    return next;
  },
  async exists(key: string) {
    return store.has(key) && !isExpired(store.get(key)) ? 1 : 0;
  },
};

export default redis;
