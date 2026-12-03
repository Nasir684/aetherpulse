import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached } from "@/lib/billing";
import { localFallback } from "@/lib/localFallback";

export async function POST(req: Request) {
  const body = await req.json();
  const ideaA = body.ideaA || body.parentA || "";
  const ideaB = body.ideaB || body.parentB || "";

  if (!ideaA || !ideaB) {
    return NextResponse.json(localFallback(ideaA || "Idea A", ideaB || "Idea B"));
  }

  // 1. CACHE FIRST - $0
  const cached = getCached(ideaA, ideaB);
  if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });

  // 2. NO KEY = FREE MODE ONLY
  const apiKey = process.env.GEMINI_API_KEY || process.env.FREE_AI_KEY;
  if (!apiKey) {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }

  // 3. BILLING GUARD
  const estimatedCost = 0.001;
  if (!canSpend(estimatedCost)) {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }

  // 4. CALL GEMINI
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Combine into 1 practical experiment: 1) ${ideaA} 2) ${ideaB}. Under 80 words. Give a clear title and a 7-day experiment.` }] }],
      }),
    });

    if (!res.ok) {
      return NextResponse.json(localFallback(ideaA, ideaB));
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Try combining them.";
    addSpend(estimatedCost);
    const result = { title: `${ideaA} × ${ideaB}`, content: text, noveltyScore: 0.85, source: "gemini", cost: estimatedCost };
    setCached(ideaA, ideaB, result);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }
}
