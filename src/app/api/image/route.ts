// src/app/api/image/route.ts - Pollinations + Upstash Redis Image Cache
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function cleanPromptText(prompt: string) {
  let p = prompt.slice(0, 500).trim()
    .replace(/with text|with words|with letters|write .*|text .*|certificate|book page|poster with text/gi, "")
    .trim();
  if (!p) p = "cute cartoon cat in garden";
  return `${p}, cute, colorful, clear illustration, for kids, no text, no words, no letters, no watermark`;
}

function imageKey(cleanPrompt: string) {
  const clean = cleanPrompt.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 100);
  return `aether:image:${clean}`;
}

async function fetchImage(cleanPrompt: string) {
  const seed = Math.floor(Math.random() * 999999);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true&enhance=false&safe=true`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (res.ok) return await res.arrayBuffer();
  // Fallback to turbo
  const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&model=turbo&nologo=true&enhance=false&safe=true`;
  const res2 = await fetch(fallbackUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res2.ok) throw new Error("Image generation failed");
  return await res2.arrayBuffer();
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, student } = await req.json().catch(() => ({}));
    if (!prompt || !prompt.trim()) return new Response("No prompt", { status: 400 });

    // Rate Limit - 10 images / min per student
    if (student) {
      try {
        const rateKey = `aether:image:rate:${String(student).toLowerCase().replace(/\s+/g, "_")}`;
        const count = await redis.incr(rateKey);
        if (count === 1) await redis.expire(rateKey, 60);
        if (count > 10) return new Response("Slow down, 1 minute baad phir try karo.", { status: 429 });
      } catch {}
    }

    const cleanPrompt = cleanPromptText(prompt);
    const key = imageKey(cleanPrompt);

    // 1. Check Redis Cache - Same prompt = Same image, instant
    try {
      const cached = (await redis.get(key)) as string | null;
      if (cached) {
        const buf = Buffer.from(cached, "base64");
        return new Response(buf, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Cache": "redis-hit" } });
      }
    } catch {}

    // 2. Cache Miss - Generate
    const buffer = await fetchImage(cleanPrompt);

    // 3. Save to Redis - Base64, TTL 7 days
    // Only cache if < 800KB to stay under Upstash limit
    try {
      if (buffer.byteLength < 800 * 1024) {
        const b64 = Buffer.from(buffer).toString("base64");
        await redis.set(key, b64, { ex: 604800 }); // 7 days
      }
    } catch {}

    return new Response(buffer, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store", "X-Cache": "miss" } });
  } catch (e: any) {
    return new Response(e.message || "Image failed", { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let prompt = url.searchParams.get("prompt") || "cute cartoon cat in garden";
    const cleanPrompt = cleanPromptText(prompt);
    const key = imageKey(cleanPrompt);

    try {
      const cached = (await redis.get(key)) as string | null;
      if (cached) {
        const buf = Buffer.from(cached, "base64");
        return new Response(buf, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Cache": "redis-hit" } });
      }
    } catch {}

    const buffer = await fetchImage(cleanPrompt);
    try {
      if (buffer.byteLength < 800 * 1024) {
        await redis.set(key, Buffer.from(buffer).toString("base64"), { ex: 604800 });
      }
    } catch {}
    return new Response(buffer, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store", "X-Cache": "miss" } });
  } catch (e: any) {
    return new Response(e.message, { status: 500 });
  }
          }
