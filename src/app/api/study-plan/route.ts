// src/app/api/study-plan/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { diaryText, studentClass, days } = await req.json();
    if (!diaryText) return NextResponse.json({ ok: false, error: "diary needed" }, { status: 400 });
    const prompt = `Make a ${days || 7}-day study plan for ${studentClass || "Class 7"} Pakistani student. Diary / Syllabus:
${diaryText.slice(0, 4000)}
Return JSON ONLY:
{"plan": [{"day": "Day 1 - Monday", "tasks": ["Task 1 - 30 min", "Task 2 - 20 min"], "tip": "1 line tip"}]}
Rules: 2-3 tasks per day, 20-30 min each, easy, include revision day, Roman Urdu mix.`;
    const { text } = await callAI(prompt, 1500);
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return NextResponse.json({ ok: false, error: "Parse fail" }, { status: 500 });
    return NextResponse.json({ ok: true, ...JSON.parse(m[0]) });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
