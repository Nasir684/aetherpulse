// src/app/api/voice-quiz/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

const parse = (v: any) => {
  if (!v) return null;
  if (typeof v === "string") { try { return JSON.parse(v); } catch { return v; } }
  return v;
};

export async function GET(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  const data = await redis.get(keys.voiceQuiz(student));
  return NextResponse.json({ quiz: parse(data) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { student, quiz, topic, studentClass } = body;

    if (quiz) {
      if (!student) return NextResponse.json({ error: "Student required" }, { status: 400 });
      await redis.set(keys.voiceQuiz(student), JSON.stringify({ ...quiz, updatedAt: Date.now() }), { ex: 7200 });
      return NextResponse.json({ ok: true });
    }

    const t = (topic || "Photosynthesis").toString().trim();
    const cls = studentClass || "Class 7";

    const prompt = `Create ONE short oral quiz question for a ${cls} student in Pakistan on topic: ${t}.
Rules:
- Question must be answerable by speaking in 2-3 sentences.
- Simple English.
- Ask understanding, not only definition. Example style: "Why do plants need sunlight? Give one example."
- Reply with ONLY the question text. No numbering, no explanation, no quotes.`;

    const { text } = await callAI(prompt, 300);
    const question = text?.trim().replace(/^["']|["']$/g, "");

    if (!question) {
      return NextResponse.json({ error: "Could not create question. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, question });
  } catch {
    return NextResponse.json({ error: "Could not create question. Please try again." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  await redis.del(keys.voiceQuiz(student));
  return NextResponse.json({ ok: true });
}
