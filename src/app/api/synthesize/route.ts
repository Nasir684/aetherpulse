import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { a, b } = await req.json();
    if (!a?.title || !b?.title) {
      return NextResponse.json({ error: "Missing ideas" }, { status: 400 });
    }

    const apiKey = process.env.AI_API_KEY;
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
    const model = process.env.AI_MODEL || "gpt-4o-mini";

    if (!apiKey) {
      return NextResponse.json({ error: "NO_KEY" }, { status: 200 });
    }

    const prompt = `You are a practical innovation facilitator. Two ideas have been connected. Produce a useful, grounded concept that a person or small team could act on—not a vague slogan or science-fiction speculation. Prefer low-cost, accessible experiments and state assumptions rather than inventing facts.

Idea A: "${a.title}"\n${a.content || "No extra context supplied."}

Idea B: "${b.title}"\n${b.content || "No extra context supplied."}

Return only valid JSON with this shape:
{
  "title": "clear, specific concept title (max 60 characters)",
  "content": "2-4 sentences: explain who it helps and how, then give a concrete first experiment with a measurable outcome and an immediate next step. Avoid generic advice.",
  "noveltyScore": 0.0
}
The noveltyScore must be a number from 0 to 1; do not claim certainty or promise results.`;

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.65,
        max_tokens: 350,
      }),
    });

    if (!res.ok) throw new Error("AI request failed");
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

    return NextResponse.json({
      title: typeof parsed.title === "string" ? parsed.title.slice(0, 60) : "Practical idea",
      content: typeof parsed.content === "string" ? parsed.content : "",
      noveltyScore: Math.min(1, Math.max(0, Number(parsed.noveltyScore) || 0.7)),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "FAILED" }, { status: 500 });
  }
}
