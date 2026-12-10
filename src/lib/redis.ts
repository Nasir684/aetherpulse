// src/lib/redis.ts - Real Upstash if env exists, else in-memory fallback
import { Redis } from "@upstash/redis";

const hasUpstash = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

// --- In-memory fallback (local dev only) ---
const store = new Map<string, { value: string; expiresAt?: number }>();
const sets = new Map<string, Set<string>>();
function isExpired(entry?: { value: string; expiresAt?: number }) {
  if (!entry) return true;
  if (entry.expiresAt && Date.now() > entry.expiresAt) return true;
  return false;
}
const memoryRedis = {
  async get<T = string>(key: string): Promise<T | null> {
    const entry = store.get(key);
    if (isExpired(entry)) { if (entry) store.delete(key); return null; }
    try { return JSON.parse(entry!.value) as T; } catch { return entry!.value as unknown as T; }
  },
  async set(key: string, value: unknown, opts?: { ex?: number; px?: number }) {
    const str = typeof value === "string" ? value : JSON.stringify(value);
    let expiresAt: number | undefined;
    if (opts?.ex) expiresAt = Date.now() + opts.ex * 1000;
    if (opts?.px) expiresAt = Date.now() + opts.px;
    store.set(key, { value: str, expiresAt });
    return "OK";
  },
  async del(...keys: string[]) { let n = 0; for (const k of keys) if (store.delete(k)) n++; return n; },
  async incr(key: string) {
    const cur = parseInt(((await this.get(key)) as any) || "0", 10) || 0;
    const next = cur + 1; await this.set(key, String(next)); return next;
  },
  async exists(key: string) { return store.has(key) && !isExpired(store.get(key)) ? 1 : 0; },
  async smembers(key: string): Promise<string[]> { return Array.from(sets.get(key) || []); },
  async sadd(key: string, ...members: string[]) {
    if (!sets.has(key)) sets.set(key, new Set());
    const s = sets.get(key)!; let added = 0;
    for (const m of members) { if (!s.has(m)) { s.add(m); added++; } }
    return added;
  },
  async srem(key: string, ...members: string[]) {
    const s = sets.get(key); if (!s) return 0; let removed = 0;
    for (const m of members) { if (s.delete(m)) removed++; }
    return removed;
  },
};

export const redis: any = hasUpstash ? Redis.fromEnv() : memoryRedis;

export async function getGalaxies(): Promise<any[]> {
  const ids = await redis.smembers("galaxies:all");
  const galaxies = [];
  for (const id of ids) {
    const g = await redis.get(`galaxy:${id}`);
    if (g) galaxies.push(typeof g === "string" ? JSON.parse(g) : g);
  }
  return galaxies;
}

export default redis;
