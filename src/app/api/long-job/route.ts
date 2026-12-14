// src/app/api/long-job/route.ts - Start job, check status - Background PPT / MCQ / Grading
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { callAI } from "@/lib/ai";

const keyFor = (student: string, jobId: string) => `aether:job:${student.toLowerCase().replace(/[^a-z0-9]/g, "_")}:${jobId}`;

// POST: Start job
export async function POST(req: Request) {
  try {
    const { student, type, topic, studentClass } = await req.json();
    const jobId = Date.now().toString();
    const key = keyFor(student || "Student", jobId);
    await redis.set(key, JSON.stringify({ status: "working", type, topic, createdAt: Date.now() }));
    // Do work now (Vercel: 60s max, enough for PPT/MCQ text)
    let result = "";
    if (type === "ppt") {
      const { text } = await callAI(`Make PPT outline for ${studentClass} on "${topic}". 6 slides, each: Title + 3 bullets. Roman Urdu mix.`, 1500);
      result = text;
    } else if (type === "mcq") {
      const { text } = await callAI(`Generate 10 MCQs for ${studentClass} on "${topic}". Format: Q: | A: | B: | C: | D: | Correct: | Explain:`, 1500);
      result = text;
    } else if (type === "grade") {
      const { text } = await callAI(`Grade this oral answer for ${studentClass}. Topic: "${topic}". Give score /10 + 2 lines feedback in Roman Urdu.`, 800);
      result = text;
    } else {
      const { text } = await callAI(`Do this task for ${studentClass}: ${topic}. Short, clear.`, 1200);
      result = text;
    }
    await redis.set(key, JSON.stringify({ status: "done", type, topic, result, doneAt: Date.now() }));
    await redis.expire(key, 24 * 3600);
    return NextResponse.json({ ok: true, jobId, status: "done", result });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}

// GET: Check job
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const data = await redis.get(keyFor(p.get("student") || "Student", p.get("jobId") || ""));
  if (!data) return NextResponse.json({ ok: false, error: "Job not found" }, { status: 404 });
  return NextResponse.json({ ok: true, ...(typeof data === "string" ? JSON.parse(data) : data) });
}
