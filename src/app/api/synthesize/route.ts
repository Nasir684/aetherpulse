import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached } from "@/lib/billing";
import { localFallback } from "@/lib/localFallback";

export async function POST(req: Request) {
  // FIX: Accept BOTH formats - ideaA/ideaB AND parentA/parentB
  const body = await req.json();
  const ideaA = body.ideaA || body.parentA || "";
  const ideaB = body.ideaB || body.parentB || "";

  // If empty -> local, never crash
  if (!ideaA || !ideaB) {
    return NextResponse.json(localFallback(ideaA || "Idea A", ideaB || "Idea B"));
  }

  // 1. CACHE FIRST - $0
  const cached = getCached(ideaA, ideaB);
  if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });

  // 2. NO KEY = FREE MODE ONLY (never error)
  if (!process.env.GROK_API_KEY) {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }

  // 3. BILLING GUARD - 40% rule: $0.50 revenue -> $0.20 budget
  const estimatedCost = 0.002; // grok-3-mini ~300 tokens
  if (!canSpend(estimatedCost)) {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }

  // 4. CALL GROK - Cheap model only
  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.GROK_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "grok-3-mini",
        max_tokens: 300,
        messages: [{ role: "user", content: `Combine into 1 practical experiment: 1) ${ideaA} 2) ${ideaB}. Under 80 words.` }],
      }),
    });

    // If Grok returns error (bad key, quota) -> Local, don't charge
    if (!res.ok) {
      return NextResponse.json(localFallback(ideaA, ideaB));
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "Try combining them.";
    addSpend(estimatedCost);
    const result = { title: `${ideaA} × ${ideaB}`, content: text, noveltyScore: 0.85, source: "grok", cost: estimatedCost };
    setCached(ideaA, ideaB, result);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(localFallback(ideaA, ideaB));
  }
}
