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
      return NextResponse.json(
        { ok: false, source: "error", error: "MISSING_INPUT: Need a claim or idea" },
        { status: 400 }
      );
    }

    const apiKey = process.env.AI_API_KEY;
    const baseUrl = (process.env.AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai/").replace(/\/$/, "");
    const model = process.env.AI_MODEL || "gemini-2.5-flash-lite";

    if (!apiKey) {
      return NextResponse.json(
        { ok: false, source: "error", error: "NO_API_KEY: AI_API_KEY is not set on Vercel" },
        { status: 500 }
      );
    }

    const prompt = `You are AetherPulse Black Hole, a truth-pressuring reasoning partner.
Analyze this claim. Do NOT just agree. Extract claims, check evidence, give confidence and strongest counter-view.

Claim / Input: ${a}
User memory / context (use only if relevant): ${b || "None"}

Return ONLY valid JSON, no markdown:
{
  "title": "Short direct answer, max 12 words",
  "description": "2-3 sentences: what is supported, what is not",
  "firstStep": "Strongest counter-view in 1-2 sentences",
  "experiment": "What we don't know + one next step to verify",
  "novelty": 70
}`;

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "You return only valid JSON." },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 600,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { ok: false, source: "error", error: `AI_HTTP_${res.status}: ${text.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());

    return NextResponse.json({
      ok: true,
      source: "ai",
      title: String(parsed.title || "Analysis").slice(0, 120),
      description: String(parsed.description || "").slice(0, 1000),
      firstStep: String(parsed.firstStep || "").slice(0, 500),
      experiment: String(parsed.experiment || "").slice(0, 500),
      novelty: Number(parsed.novelty) || 70,
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` },
      { status: 500 }
    );
  }
}
