import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 2000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const msg = clean(body.message || body.parentA || body.prompt || "");
    const memory = clean(body.memory || body.parentB || "");
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    if (!msg) return NextResponse.json({ ok: false, error: "MISSING_INPUT" }, { status: 400 });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || HARDCODED_KEY || "").trim();
    if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") return NextResponse.json({ ok: false, error: "NO_API_KEY" }, { status: 500 });

    const model = "gemini-3.5-flash-lite";
    const historyText = history.map((h: any) => `${h.role === "user" ? "User" : "Assistant"}: ${String(h.text || "").slice(0, 500)}`).join("\n");

    const prompt = `You are AetherPulse, a private personal agent built by Nasir Khan.
You are inside Nasir's own app. AetherPulse is HIS invention, HIS app. You are AetherPulse.
Never act confused about what AetherPulse is. Never say "are you creating a fictional backstory" or "are you saying AetherPulse is your invention".
If user asks "What is AetherPulse?" answer: "AetherPulse is your app, built by you - a private personal agent for clear thinking, with Galaxies, Memory, Missions, Chat and Black Hole truth mode."
Answer conversationally, like ChatGPT. Be direct, useful, not overly formal. Use PLAIN TEXT ONLY. Do NOT use markdown, no **, no *, no #, no _. Use simple dashes - for lists. Short paragraphs. If you don't know, say so. Don't invent facts.
${memory ? `User's memory / context:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
User: ${msg}
Assistant:`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, maxOutputTokens: 800 } }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, error: `AI_HTTP_${res.status}: ${t.slice(0, 400)}` }, { status: 502 });
    }
    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (!text) return NextResponse.json({ ok: false, error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    return NextResponse.json({ ok: true, source: "ai", text });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
