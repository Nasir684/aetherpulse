// src/app/api/chapter/route.ts
import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { topic, studentClass } = await req.json();
    const t = String(topic || "Photosynthesis").trim();

    const prompt = `You are a friendly tutor for ${studentClass || "Class 7"} student in Pakistan.
Give a full chapter summary of "${t}" in simple words.

Use exactly these headings:
1. What is it?
2. Main Points
3. How it Works / Steps
4. Real Life Example
5. Important for Exam
6. One Line to Remember

Rules:
- Simple English, short sentences
- Use cricket or daily life example from Pakistan where possible
- Medium-long, complete, finish properly
- Plain text only, no markdown symbols like ** or ##
- Do not add Sources or links`;

    const { text } = await callAI(prompt, 2500);
    if (!text) {
      return NextResponse.json(
        { summary: "", error: "Could not create summary. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({ summary: text, text });
  } catch {
    return NextResponse.json(
      { summary: "", error: "Could not create summary. Please try again." },
      { status: 500 }
    );
  }
}
