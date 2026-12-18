// src/app/api/study-plan/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { diaryText, topic, studentClass, days } = body;

    // Mode 1: Topic plan from StudyPlan component
    if (topic && !diaryText) {
      const t = String(topic).trim();
      const prompt = `You are a friendly tutor for ${studentClass || "Class 7"} student in Pakistan.
Make a real 7-day study plan to master "${t}". Plan must be specific to this topic, not generic.

For each day use exactly this format:
Day 1: (title specific to ${t})
- Learn: (what exactly, 20 minutes)
- Do: (one activity: draw, write, explain aloud, or practice)
- Check: (1 question to test)

Continue Day 2 to Day 7. Day 6 must be practice questions. Day 7 must be revision + self test.

Rules:
- Simple English, short lines
- Each day different sub-topic of ${t}, in learning order
- Plain text only, no markdown symbols like ** or ##
- Do not add Sources or links
- Finish Day 7 completely`;

      const { text } = await callAI(prompt, 2500);
      if (!text) {
        return NextResponse.json(
          { ok: false, plan: "", error: "Could not create study plan. Please try again." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, plan: text, text });
    }

    // Mode 2: Diary / syllabus plan (old feature, kept working)
    if (diaryText) {
      const prompt = `Make a ${days || 7}-day study plan for ${studentClass || "Class 7"} Pakistani student. Diary / Syllabus:
${String(diaryText).slice(0, 4000)}
Return JSON ONLY:
{"plan": [{"day": "Day 1 - Monday", "tasks": ["Task 1 - 30 min", "Task 2 - 20 min"], "tip": "1 line tip"}]}
Rules: 2-3 tasks per day, 20-30 min each, easy, include revision day, Roman Urdu mix.`;

      const { text } = await callAI(prompt, 2500);
      const m = (text || "").replace(/```json|```/g, "").match(/\{[\s\S]*\}/);
      if (!m) {
        return NextResponse.json(
          { ok: false, error: "Could not create study plan. Please try again." },
          { status: 502 }
        );
      }
      try {
        const parsed = JSON.parse(m[0]);
        return NextResponse.json({ ok: true, ...parsed });
      } catch {
        return NextResponse.json(
          { ok: false, error: "Could not create study plan. Please try again." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json(
      { ok: false, error: "Topic or diary needed" },
      { status: 400 }
    );
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: "Could not create study plan. Please try again." },
      { status: 500 }
    );
  }
}
