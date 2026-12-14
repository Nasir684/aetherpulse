// src/app/api/visual-memory/route.ts - Save / Get last seen objects
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

const keyFor = (student: string) => `aether:visual:${student.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

export async function GET(req: Request) {
  const student = new URL(req.url).searchParams.get("student") || "Student";
  const list = await redis.lrange(keyFor(student), 0, 4);
  return NextResponse.json({ ok: true, items: list.map((s: string) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean) });
}

export async function POST(req: Request) {
  try {
    const { student, label, desc, frame } = await req.json();
    if (!label) return NextResponse.json({ ok: false, error: "label needed" }, { status: 400 });
    const item = { label, desc: desc || "", frame: frame?.slice(0, 20000) || "", time: new Date().toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" }), date: new Date().toDateString() };
    await redis.lpush(keyFor(student || "Student"), JSON.stringify(item));
    await redis.ltrim(keyFor(student || "Student"), 0, 4);
    await redis.expire(keyFor(student || "Student"), 7 * 24 * 3600);
    return NextResponse.json({ ok: true, item });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
