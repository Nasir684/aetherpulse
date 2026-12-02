import { NextResponse } from "next/server";
import { canSpend, addSpend, getCached, setCached } from "@/lib/billing";
import { localFallback } from "@/lib/localFallback";

export async function POST(req: Request) {
  const { ideaA, ideaB } = await req.json();
  const cached = getCached(ideaA, ideaB);
  if (cached) return NextResponse.json({ ...cached, source: "cache", cost: 0 });

  const estimatedCost = 0.002;
  if (!canSpend(estimatedCost)) return NextResponse.json(localFallback(ideaA, ideaB));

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
