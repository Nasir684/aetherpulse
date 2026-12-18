// src/app/api/oral-exam/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { topic, studentClass } = await req.json().catch(() => ({}));
    const t = String(topic || "Photosynthesis").trim();
    const prompt = `You are an oral examiner for ${studentClass || "Class 7"} student in Pakistan.
Ask ONE oral exam question about "${t}".
Rules:
- Question must need speaking 4-6 lines, not yes/no
- Ask about meaning, process, or example, vary each time
- Reply with ONLY the question, no numbering, no extra text`;
    const { text } = await callAI(prompt, 300);
    const question = (text || "").trim();
    if (!question) {
      return NextResponse.json({ question: "", error: "Could not create question. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, question, q: question });
  } catch {
    return NextResponse.json({ question: "", error: "Could not create question. Please try again." }, { status: 500 });
  }
}
