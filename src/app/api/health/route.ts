import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function testGemini(key?: string, model = "gemini-3.5-flash-lite") {
  if (!key) return "missing";
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${key.trim()}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }], generationConfig: { maxOutputTokens: 5 } }),
        signal: AbortSignal.timeout(15000),
      }
    );
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testGroq(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key.trim()}` },
      body: JSON.stringify({ model: "openai/gpt-oss-20b", messages: [{ role: "user", content: "hi" }], max_tokens: 5 }),
      signal: AbortSignal.timeout(15000),
    });
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testOpenRouter(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { Authorization: `Bearer ${key.trim()}` },
      signal: AbortSignal.timeout(15000),
    });
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testCloudflare(token?: string, accountId?: string) {
  if (!token || !accountId) return "missing";
  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}/ai/v1/chat/completions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.trim()}` },
        body: JSON.stringify({
          model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          messages: [{ role: "user", content: "hi" }],
          max_tokens: 5,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testCohere(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch("https://api.cohere.com/v2/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key.trim()}` },
      body: JSON.stringify({
        model: "command-a-03-2025",
        messages: [{ role: "user", content: "hi" }],
        max_tokens: 5,
      }),
      signal: AbortSignal.timeout(15000),
    });
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testWeather(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=Wana&appid=${key.trim()}&units=metric`,
      { signal: AbortSignal.timeout(15000) }
    );
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testTavily(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: key.trim(), query: "test", max_results: 1 }),
      signal: AbortSignal.timeout(15000),
    });
    return r.ok ? "ok" : `fail ${r.status}`;
  } catch { return "fail network"; }
}

async function testCricket(key?: string) {
  if (!key) return "missing";
  try {
    const r = await fetch(
      `https://api.cricapi.com/v1/currentMatches?apikey=${key.trim()}&offset=0`,
      { cache: "no-store", signal: AbortSignal.timeout(15000) }
    );
    if (!r.ok) return `fail ${r.status}`;
    const data = await r.json();
    return data.status === "success" ? "ok" : `fail ${data.status || "unknown"}`;
  } catch { return "fail network"; }
}

export async function GET(req: NextRequest) {
  const secret = (process.env.HEALTH_KEY || "").trim();
  const given = req.nextUrl.searchParams.get("key") || "";
  if (!secret || given !== secret) {
    return NextResponse.json({ error: "locked" }, { status: 401 });
  }

  const key1 = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
  const key2 = process.env.GEMINI_API_KEY_2;

  const [
    gemini35Key1, gemini35Key2,
    gemini31Key1, gemini31Key2,
    gemmaKey1, gemmaKey2,
    groq, openrouter, cloudflare, cohere,
    weather, tavily, cricket
  ] = await Promise.all([
    testGemini(key1, "gemini-3.5-flash-lite"),
    testGemini(key2, "gemini-3.5-flash-lite"),
    testGemini(key1, "gemini-3.1-flash-lite"),
    testGemini(key2, "gemini-3.1-flash-lite"),
    testGemini(key1, "gemma-4-31b-it"),
    testGemini(key2, "gemma-4-31b-it"),
    testGroq(process.env.GROQ_API_KEY),
    testOpenRouter(process.env.OPENROUTER_API_KEY),
    testCloudflare(process.env.CLOUDFLARE_API_TOKEN, process.env.CLOUDFLARE_ACCOUNT_ID),
    testCohere(process.env.COHERE_API_KEY),
    testWeather(process.env.OPENWEATHER_API_KEY),
    testTavily(process.env.TAVILY_API_KEY),
    testCricket(process.env.CRICAPI_KEY),
  ]);

  return NextResponse.json({
    gemini35Key1,
    gemini35Key2,
    gemini31Key1,
    gemini31Key2,
    gemmaKey1,
    gemmaKey2,
    groq,
    openrouter,
    cloudflare,
    cohere,
    weather,
    tavily,
    cricket,
    redis: process.env.UPSTASH_REDIS_REST_URL ? "present" : "missing",
  });
}
