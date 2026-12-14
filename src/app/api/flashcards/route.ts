// src/app/api/flashcards/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { topic, studentClass, count } = await req.json();
    if (!topic) return NextResponse.json({ ok: false, error: "topic needed" }, { status: 400 });
    const prompt = `Make ${count || 10} flashcards for ${studentClass || "Class 7"} on topic: "${topic}". Return JSON ONLY, no markdown:
{"cards": [{"q": "Question in simple English + Roman Urdu", "a": "Answer in 1-2 lines, easy words", "hint": "1 word hint"}]}
Rules: Short, exam-focused, mix easy + hard.`;
    const { text } = await callAI(prompt, 1500);
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return NextResponse.json({ ok: false, error: "Parse fail" }, { status: 500 });
    return NextResponse.json({ ok: true, ...JSON.parse(m[0]) });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
