// src/app/api/image/route.ts - Cloudflare FLUX + Pollinations fallback + Redis Cache
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function cleanPromptText(prompt: string) {
  let p = prompt.slice(0, 500).trim()
    .replace(/with text|with words|with letters|certificate|book page|poster with text/gi, "")
    .trim();
  if (!p) p = "a cat in a garden";
  return `${p}, detailed, clear, high quality, no text, no words, no letters, no watermark`;
}

function imageKey(cleanPrompt: string) {
  const clean = cleanPrompt.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 100);
  return `aether:image:v3:${clean}`;
}

async function fetchCloudflare(cleanPrompt: string): Promise<ArrayBuffer> {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) throw new Error("cloudflare missing");
  const r = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ prompt: cleanPrompt, steps: 4 }),
      signal: AbortSignal.timeout(40000),
    }
  );
  if (!r.ok) throw new Error(`cloudflare ${r.status}`);
  const data = await r.json();
  const image = data?.result?.image;
  if (!image) throw new Error("cloudflare empty");
  const buf = Buffer.from(image, "base64");
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

async function fetchPollinations(cleanPrompt: string): Promise<ArrayBuffer> {
  const seed = Math.floor(Math.random() * 999999);
  for (const model of ["flux", "turbo"]) {
    try {
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&model=${model}&nologo=true&enhance=false&safe=true`;
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(25000) });
      if (res.ok) return await res.arrayBuffer();
    } catch {}
  }
  throw new Error("Image generation failed");
}

async function fetchImage(cleanPrompt: string) {
  try {
    return await fetchCloudflare(cleanPrompt);
  } catch {
    return await fetchPollinations(cleanPrompt);
  }
}

async function getImage(prompt: string) {
  const cleanPrompt = cleanPromptText(prompt);
  const key = imageKey(cleanPrompt);
  try {
    const cached = (await redis.get(key)) as string | null;
    if (cached) return { buffer: Buffer.from(cached, "base64"), cache: "redis-hit" };
  } catch {}
  const buffer = await fetchImage(cleanPrompt);
  try {
    if (buffer.byteLength < 800 * 1024) {
      await redis.set(key, Buffer.from(buffer).toString("base64"), { ex: 604800 });
    }
  } catch {}
  return { buffer, cache: "miss" };
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, student } = await req.json().catch(() => ({}));
    if (!prompt || !prompt.trim()) return new Response("No prompt", { status: 400 });
    if (student) {
      try {
        const rateKey = `aether:image:rate:${String(student).toLowerCase().replace(/\s+/g, "_")}`;
        const count = await redis.incr(rateKey);
        if (count === 1) await redis.expire(rateKey, 60);
        if (count > 10) return new Response("Slow down, 1 minute baad phir try karo.", { status: 429 });
      } catch {}
    }
    const { buffer, cache } = await getImage(prompt);
    return new Response(buffer as any, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store", "X-Cache": cache } });
  } catch (e: any) {
    return new Response(e.message || "Image failed", { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const prompt = req.nextUrl.searchParams.get("prompt") || "a cat in a garden";
    const { buffer, cache } = await getImage(prompt);
    return new Response(buffer as any, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Cache": cache } });
  } catch (e: any) {
    return new Response(e.message || "Image failed", { status: 500 });
  }
}
