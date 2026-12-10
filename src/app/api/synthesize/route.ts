import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

function parseAI(raw: string, fallbackTitle: string) {
  const text = raw.trim();
  if (!text) return null;
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); } catch {}
  const m = text.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return { title: fallbackTitle.slice(0, 100), description: text.slice(0, 1000), firstStep: "Ask for the strongest counter-argument.", experiment: "Paste source text for deeper check.", novelty: 70 };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const a = clean(body.parentA || body.titleA || body.prompt || "");
    const b = clean(body.parentB || body.titleB || body.memory || "");
    if (!a) return NextResponse.json({ ok: false, source: "error", error: "MISSING_INPUT" }, { status: 400 });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || process.env.FREE_AI_KEY || "").trim();
    if (!apiKey) return NextResponse.json({ ok: false, source: "error", error: "NO_API_KEY in aetherpulse-s569 - set AI_API_KEY in Vercel > Settings > Env Vars > Production" }, { status: 500 });

    const envModel = (process.env.AI_MODEL || "").trim().replace(/^models\//, "").replace(/["'\s]/g, "");
    // Try fastest first, then fallback models
    const models = envModel ? [envModel, "gemini-2.5-flash-lite", "gemini-3.8-flash"] : ["gemini-2.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];
    const uniqueModels = [...new Set(models)];

    const prompt = `Return ONLY JSON: {"title":"Short answer max 12 words","description":"2 sentences: supported vs not","firstStep":"Counter-view 1 sentence","experiment":"Unknown + next step","novelty":70} Claim: ${a} Context: ${b || "None"}`;

    let lastError = "";
    for (const model of uniqueModels) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.5, maxOutputTokens: 400 } }),
          signal: AbortSignal.timeout(25000),
        });
        if (!res.ok) {
          const t = await res.text().catch(() => "");
          lastError = `Model ${model} -> AI_HTTP_${res.status}: ${t.slice(0, 300)}`;
          console.log(lastError);
          continue; // try next model
        }
        const data = await res.json();
        const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
        if (!raw) { lastError = `Model ${model} -> EMPTY_AI_RESPONSE`; continue; }
        const parsed = parseAI(raw, a);
        if (!parsed) { lastError = `Model ${model} -> PARSE_FAILED: ${raw.slice(0, 200)}`; continue; }
        return NextResponse.json({ ok: true, source: "ai", modelUsed: model, title: String(parsed.title || "Analysis").slice(0, 120), description: String(parsed.description || raw).slice(0, 1000), firstStep: String(parsed.firstStep || "").slice(0, 500), experiment: String(parsed.experiment || "").slice(0, 500), novelty: Number(parsed.novelty) || 70 });
      } catch (e: any) {
        lastError = `Model ${model} -> ${e?.name === "TimeoutError" || e?.message?.includes("aborted") ? "TIMEOUT after 25s" : e?.message || "Unknown"}`;
        console.log(lastError);
        continue;
      }
    }
    return NextResponse.json({ ok: false, source: "error", error: `ALL_MODELS_FAILED: ${lastError}` }, { status: 502 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
