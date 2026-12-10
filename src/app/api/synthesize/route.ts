import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const a = clean(body.parentA || body.titleA || body.prompt || "");
    const b = clean(body.parentB || body.titleB || body.memory || "");
    if (!a) return NextResponse.json({ ok: false, source: "error", error: "MISSING_INPUT" }, { status: 400 });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || HARDCODED_KEY || "").trim();
    if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") return NextResponse.json({ ok: false, source: "error", error: "NO_API_KEY - paste your key in HARDCODED_KEY" }, { status: 500 });

    const model = "gemini-3.5-flash-lite";
    const prompt = `Return ONLY JSON: {"title":"Short answer max 12 words","description":"2 sentences: supported vs not","firstStep":"Counter-view 1 sentence","experiment":"Unknown + next step","novelty":70} Claim: ${a} Context: ${b || "None"}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.5, maxOutputTokens: 400 } }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, source: "error", error: `AI_HTTP_${res.status}: ${t.slice(0, 400)}` }, { status: 502 });
    }

    const data = await res.json();
    const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (!raw) return NextResponse.json({ ok: false, source: "error", error: "EMPTY_AI_RESPONSE" }, { status: 502 });

    let parsed: any = null;
    try { parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()); }
    catch {
      const m = raw.match(/\{[\s\S]*\}/);
      if (m) { try { parsed = JSON.parse(m[0]); } catch {} }
    }
    if (!parsed) return NextResponse.json({ ok: true, source: "ai", title: a.slice(0, 100), description: raw.slice(0, 1000), firstStep: "Ask for counter-argument.", experiment: "Paste source.", novelty: 70 });

    return NextResponse.json({ ok: true, source: "ai", title: String(parsed.title || "Analysis").slice(0, 120), description: String(parsed.description || raw).slice(0, 1000), firstStep: String(parsed.firstStep || "").slice(0, 500), experiment: String(parsed.experiment || "").slice(0, 500), novelty: Number(parsed.novelty) || 70 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
