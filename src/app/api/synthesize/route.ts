import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const a = clean(body.parentA || body.titleA || body.prompt || "");
    const b = clean(body.parentB || body.titleB || body.memory || "");
    if (!a) {
      return NextResponse.json({ ok: false, source: "error", error: "MISSING_INPUT" }, { status: 400 });
    }
    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || process.env.FREE_AI_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json({ ok: false, source: "error", error: "NO_API_KEY in aetherpulse-s569" }, { status: 500 });
    }
    const model = (process.env.AI_MODEL || "gemini-3.8-flash").trim().replace(/^models\//, "").replace(/["'\s]/g, "") || "gemini-3.8-flash";
    const prompt = `You are AetherPulse Black Hole. Analyze this claim. Do NOT just agree. Claim: ${a} Context: ${b || "None"} Return ONLY valid JSON, no markdown, no extra text: {"title":"Short direct answer, max 12 words","description":"2-3 sentences: what is supported, what is not","firstStep":"Strongest counter-view in 1-2 sentences","experiment":"What we don't know + one next step","novelty":70}`;

    const callModel = async (m: string) => {
      return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 800, responseMimeType: "application/json" } }),
        signal: AbortSignal.timeout(25000),
      });
    };

    let res = await callModel(model);
    if (!res.ok && (res.status === 400 || res.status === 404) && model !== "gemini-3.8-flash") {
      res = await callModel("gemini-3.8-flash");
    }
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, source: "error", error: `AI_HTTP_${res.status}: ${text.slice(0, 400)}` }, { status: 502 });
    }
    const data = await res.json();
    const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (!raw) {
      return NextResponse.json({ ok: false, source: "error", error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    }
    // Robust parse: try direct, then extract {...}, then fallback to raw text
    let parsed: any = null;
    try { parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()); }
    catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) { try { parsed = JSON.parse(match[0]); } catch {} }
    }
    if (!parsed) {
      // Model gave plain text - use it as description instead of crashing
      return NextResponse.json({ ok: true, source: "ai", title: a.slice(0, 100), description: raw.slice(0, 1000), firstStep: "Ask for the strongest counter-argument.", experiment: "Paste source text for deeper check.", novelty: 70 });
    }
    return NextResponse.json({ ok: true, source: "ai", title: String(parsed.title || "Analysis").slice(0, 120), description: String(parsed.description || raw).slice(0, 1000), firstStep: String(parsed.firstStep || "").slice(0, 500), experiment: String(parsed.experiment || "").slice(0, 500), novelty: Number(parsed.novelty) || 70 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
