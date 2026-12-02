import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached, getDailyBudget } from "@/lib/billing";

export async function POST(req: Request) {
  const { ideaA, ideaB } = await req.json();

  // 1. CACHE FIRST - $0
  const cached = getCached(ideaA, ideaB);
  if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });

  // 2. BILLING GUARD - 40% rule
  const estimatedCost = 0.002; // grok-3-mini ~300 tokens
  if (!canSpend(estimatedCost)) {
    return NextResponse.json({
      title: `${ideaA} + ${ideaB}`,
      content: `Try this experiment: Combine ${ideaA} with ${ideaB} for 7 days and track one result. (Free mode - daily AI budget reached)`,
      source: "local",
      cost: 0,
    });
  }

  // 3. CALL GROK - Cheap model only
  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "grok-3-mini",
        max_tokens: 300,
        messages: [{ role: "user", content: `Combine these 2 ideas into 1 practical experiment: 1) ${ideaA} 2) ${ideaB}. Keep under 80 words.` }],
      }),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "Try combining them.";
    addSpend(estimatedCost);
    const result = { title: `${ideaA} + ${ideaB}`, content: text, source: "grok", cost: estimatedCost };
    setCached(ideaA, ideaB, result);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ title: "Local Idea", content: `Combine ${ideaA} and ${ideaB}`, source: "local", cost: 0 });
  }
}
