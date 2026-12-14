// src/app/api/voice-quiz/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";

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
  const { student, quiz } = await req.json();
  if (!student) return NextResponse.json({ error: "Student required" }, { status: 400 });
  if (quiz) await redis.set(keys.voiceQuiz(student), JSON.stringify({ ...quiz, updatedAt: Date.now() }), { ex: 7200 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  await redis.del(keys.voiceQuiz(student));
  return NextResponse.json({ ok: true });
}
