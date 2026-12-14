// src/app/api/diagram/route.ts - Gemini -> JSON -> SVG
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { topic, studentClass } = await req.json();
    if (!topic) return NextResponse.json({ ok: false, error: "topic needed" }, { status: 400 });

    const prompt = `You are a diagram teacher for ${studentClass || "Class 7"} Pakistani student.
Topic: "${topic}"
Return JSON ONLY, no markdown, no extra text:
{
  "title": "Short title in English + Roman Urdu",
  "boxes": [
    { "label": "Sunlight", "desc": "Energy", "x": 50, "y": 20 },
    { "label": "Leaf", "desc": "Photosynthesis", "x": 50, "y": 90 }
  ],
  "arrows": [
    { "from": 0, "to": 1, "label": "gives" }
  ],
  "note": "1 line simple explanation in Roman Urdu"
}
Rules:
- Max 5 boxes, each x 10-90, y 10-180
- Labels short, 1-2 words, English + Urdu mix
- Arrows show flow, from index to index
- Simple for kids`;

    const { text, provider } = await callAI(prompt, 800);
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return NextResponse.json({ ok: false, error: "Diagram parse failed" }, { status: 500 });
    const data = JSON.parse(m[0]);
    return NextResponse.json({ ok: true, provider, ...data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
