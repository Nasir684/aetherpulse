// lib/redis.ts — One Shared Redis Client for Whole App
// Used by: galaxies, offers, star, publish, export
// Why: One client = Fast + No duplicate connections + Easy to fix

import { Redis } from "@upstash/redis";

// Works even if .env.local is missing (returns null-safe client in dev)
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "https://dummy.upstash.io",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "dummy-token",
});

// Helper: Get JSON safely — returns null if not found, never crashes
export async function getJSON<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get(key);
    if (!data) return null;
    if (typeof data === "string") {
      try { return JSON.parse(data) as T; } catch { return data as unknown as T; }
    }
    return data as T;
  } catch (e) {
    console.error(`Redis get failed for ${key}:`, e);
    return null;
  }
}

// Helper: Set JSON safely
export async function setJSON(key: string, value: any, ttlSeconds?: number) {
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
