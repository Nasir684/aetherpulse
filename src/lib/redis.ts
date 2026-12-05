// lib/redis.ts — One Shared Redis Client for Whole App
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

// Do not create a client with dummy credentials — it will fail on every call.
// If env vars are missing, redis is null and helpers return safe fallbacks.
export const redis: Redis | null = url && token ? new Redis({ url, token }) : null;

export const isRedisConfigured = Boolean(redis);

// Helper: Get JSON safely
export async function getJSON<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const data = await redis.get(key);
    if (!data) return null;
    if (typeof data === "string") {
      try {
        return JSON.parse(data) as T;
      } catch {
        return data as unknown as T;
      }
    }
    return data as T;
  } catch (e) {
    console.error(`Redis get failed for ${key}:`, e);
    return null;
  }
}

// Helper: Set JSON safely
export async function setJSON(key: string, value: unknown, ttlSeconds?: number) {
  if (!redis) return false;
  try {
    const str = JSON.stringify(value);
    if (ttlSeconds) {
      await redis.set(key, str, { ex: ttlSeconds });
    } else {
      await redis.set(key, str);
    }
    return true;
  } catch (e) {
    console.error(`Redis set failed for ${key}:`, e);
    return false;
  }
}

// --- AETHERPULSE HELPERS ---

// Get All Galaxies (new format: galaxies:all + galaxy:{id})
export async function getGalaxies() {
  if (!redis) {
    const old = await getJSON<any[]>("aether:galaxies");
    return old || [];
  }
  try {
    const ids = await redis.smembers("galaxies:all");
    if (!ids || ids.length === 0) {
      // Fallback: old format
      const old = await getJSON<any[]>("aether:galaxies");
      return old || [];
    }
    const pipe = redis.pipeline();
    ids.forEach((id: string) => pipe.get(`galaxy:${id}`));
    const results: any[] = await pipe.exec();
    return results
      .map((r: any) => {
        const val = Array.isArray(r) ? r[1] : r;
        if (!val) return null;
        try {
          return typeof val === "string" ? JSON.parse(val) : val;
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch (e) {
    console.error("getGalaxies failed:", e);
    return [];
  }
}

// Get All Offers
export async function getOffers() {
  try {
    const offers = await getJSON<any[]>("aether:offers");
    return offers || [];
  } catch {
    return [];
  }
}
