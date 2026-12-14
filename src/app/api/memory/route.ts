// src/app/api/memory/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";

const parse = (v: any) => {
  if (!v) return null;
  if (typeof v === "string") { try { return JSON.parse(v); } catch { return v; } }
  return v;
};

export async function GET(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  const memRaw = await redis.get(keys.memory(student));
  const weakRaw = await redis.get(keys.weak(student));
  const memory = parse(memRaw) || "";
  const weak = parse(weakRaw) || [];
  return NextResponse.json({ memory: typeof memory === "string" ? memory : JSON.stringify(memory), weak: Array.isArray(weak) ? weak : [] });
}

export async function POST(req: NextRequest) {
  const { student, memory, weak } = await req.json();
  if (!student) return NextResponse.json({ error: "Student required" }, { status: 400 });
  if (memory !== undefined) await redis.set(keys.memory(student), memory);
  if (weak !== undefined) await redis.set(keys.weak(student), JSON.stringify(weak));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  await redis.del(keys.memory(student));
  await redis.del(keys.weak(student));
  return NextResponse.json({ ok: true });
}
