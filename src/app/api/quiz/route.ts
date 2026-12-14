// src/app/api/quiz/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";

const parse = (v: any) => {
  if (!v) return null;
  if (typeof v === "string") { try { return JSON.parse(v); } catch { return v; } }
  return v;
};

export async function GET(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  const quizRaw = await redis.get(keys.quiz(student));
  const weakRaw = await redis.get(keys.weak(student));
  return NextResponse.json({ quiz: parse(quizRaw), weak: parse(weakRaw) || [] });
}

export async function POST(req: NextRequest) {
  const { student, quiz, weak } = await req.json();
  if (!student) return NextResponse.json({ error: "Student required" }, { status: 400 });
  if (quiz) await redis.set(keys.quiz(student), JSON.stringify({ ...quiz, updatedAt: Date.now() }), { ex: 7200 });
  if (weak) await redis.set(keys.weak(student), JSON.stringify(weak));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  await redis.del(keys.quiz(student));
  return NextResponse.json({ ok: true });
}
