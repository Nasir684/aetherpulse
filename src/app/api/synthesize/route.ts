import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached } from "@/lib/billing";
import { localFallback } from "@/lib/localFallback";

export async function POST(req: Request) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const ideaA = String(body.ideaA || body.parentA || "").trim();
  const ideaB = String(body.ideaB || body.parentB || "").trim();
  const forceFresh = body.forceFresh === true;

  if (!ideaA || !ideaB) {
    return NextResponse.json(localFallback(ideaA || "Idea A", ideaB || "Idea B"));
  }

  // 1. CACHE FIRST - Save cost, fast response. Skip only if user asked for fresh.
  if (!forceFresh) {
    const cached = getCached(ideaA, ideaB);
    if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });
  }

  // 2. FREE API SECOND - Try fresh Gemini only if cache missed
  const apiKey = process.env.GEMINI_API_KEY || process.env.FREE_AI_KEY;

  if (apiKey && canSpend(0.001)) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Combine into 1 practical experiment: 1) ${ideaA} 2) ${ideaB}. Under 80 words. Give a clear title and a 7-day experiment.`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (text.trim()) {
          addSpend(0.001);
          const result = {
            title: `${ideaA} × ${ideaB}`,
            content: text,
            noveltyScore: 0.85,
            source: "gemini",
            cost: 0.001,
          };
          setCached(ideaA, ideaB, result);
          return NextResponse.json(result);
        }
      }
    } catch (e) {
      console.error("Gemini synthesize failed:", e);
    }
  }

  // 3. LOCAL LAST - Never crash
  return NextResponse.json(localFallback(ideaA, ideaB));
}
