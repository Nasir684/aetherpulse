import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached } from "@/lib/billing";
import { localFallback } from "@/lib/localFallback";

export async function POST(req: Request) {
  const body = await req.json();
  const ideaA = body.ideaA || body.parentA || "";
  const ideaB = body.ideaB || body.parentB || "";
  const forceFresh = body.forceFresh === true;

  if (!ideaA || !ideaB) {
    return NextResponse.json(localFallback(ideaA || "Idea A", ideaB || "Idea B"));
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.FREE_AI_KEY;

  // 1. FREE API FIRST - Always try fresh Gemini
  if (apiKey && canSpend(0.001)) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Combine into 1 practical experiment: 1) ${ideaA} 2) ${ideaB}. Under 80 words. Give a clear title and a 7-day experiment.` }] }],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (text) {
          addSpend(0.001);
          const result = { title: `${ideaA} × ${ideaB}`, content: text, noveltyScore: 0.85, source: "gemini", cost: 0.001 };
          setCached(ideaA, ideaB, result);
          return NextResponse.json(result);
        }
      }
    } catch {}
  }

  // 2. CACHE SECOND - Skip if Force Fresh
  if (!forceFresh) {
    const cached = getCached(ideaA, ideaB);
    if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });
  }

  // 3. LOCAL LAST - Never crash
  return NextResponse.json(localFallback(ideaA, ideaB));
}
