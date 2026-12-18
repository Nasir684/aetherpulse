// src/app/api/parent-report/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { student, studentClass, activity } = await req.json().catch(() => ({}));
    const items = Array.isArray(activity) ? activity.slice(0, 50) : [];

    if (!items.length) {
      return NextResponse.json({
        ok: true,
        report: `No activity recorded this week yet for ${student || "Student"}.\n\nEncourage your child to ask 1 question daily in AI Tutor, or try Oral Exam on 1 topic. Activity will appear here automatically after that.`,
      });
    }

    const lines = items.map((a: any) => {
      const day = new Date(a.date).toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short" });
      const score = a.score !== undefined ? ` Score: ${a.score}/${a.total || 10}.` : "";
      return `- ${day}: ${a.type}${a.topic ? ` on ${a.topic}` : ""}.${score} ${a.detail || ""}`;
    }).join("\n");

    const prompt = `Write a weekly parent report for ${student || "Student"}, ${studentClass || "Class 7"}, Pakistan school parent.
Use ONLY this real activity, do not invent anything:
${lines}

Format exactly:
Overall: 1 honest line
Strong points: bullet points from activity
Needs practice: bullet points, lowest scores first
This week plan: 3 small daily tasks based on weak topics
Simple English, warm tone, under 180 words.`;

    const { text } = await callAI(prompt, 1000);
    if (!text?.trim()) {
      return NextResponse.json({ error: "Could not generate report. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, report: text.trim() });
  } catch {
    return NextResponse.json({ error: "Could not generate report. Please try again." }, { status: 500 });
  }
}
