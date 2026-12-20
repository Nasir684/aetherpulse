// src/app/api/check-answer/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { question, answer, topic, studentClass } = await req.json().catch(() => ({}));
    const a = String(answer || "").trim();
    if (!a) return NextResponse.json({ error: "Answer needed" }, { status: 400 });

    if (/don'?t know|do not know|sorry|no idea|nahi pata/i.test(a) && a.length < 60) {
      return NextResponse.json({
        ok: true,
        score: 0,
        feedback: "No problem. This answer does not explain the topic yet, so score is 0. First revise the topic in Chapter Brain, then try again in your own words.",
      });
    }

    const prompt = `You are a strict but kind examiner for ${studentClass || "Class 7"} student.
Topic: ${topic || ""}
Question: ${question || ""}
Student answer (may be typed or spoken, may be English or Roman Urdu): "${a}"

Mark ONLY content out of 10. Never comment on voice, volume, speaking louder, confidence, spelling, or grammar.
- 0-1: wrong, empty, or does not answer question
- 2-4: only 1 correct point, mostly incomplete
- 5-7: main idea correct but missing key points or example
- 8-9: correct, clear, with example
- 10: perfect, complete explanation

Reply JSON ONLY:
{"score": 0, "feedback": "2-3 lines: what was correct, what was missing, 1 tip. Simple English, or Roman Urdu if student used Roman Urdu."}`;

    const { text } = await callAI(prompt, 800);
    const m = (text || "").replace(/```json|```/g, "").match(/\{[\s\S]*\}/);
    if (!m) {
      return NextResponse.json({ error: "Could not check answer. Please try again." }, { status: 502 });
    }
    const parsed = JSON.parse(m[0]);
    const score = Math.min(10, Math.max(0, Number(parsed.score) || 0));
    return NextResponse.json({ ok: true, score, feedback: String(parsed.feedback || "") });
  } catch {
    return NextResponse.json({ error: "Could not check answer. Please try again." }, { status: 500 });
  }
}
