// src/app/api/chapters/route.ts
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

const keyFor = (cls: string) => `aether:chapters:${cls.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

// GET: List uploaded chapters for a class
export async function GET(req: Request) {
  const cls = new URL(req.url).searchParams.get("class") || "Class 7";
  const list = await redis.smembers(keyFor(cls));
  const chapters = [];
  for (const name of list) {
    const text = await redis.get(`${keyFor(cls)}:${name}`);
    chapters.push({ name, chars: typeof text === "string" ? text.length : 0 });
  }
  return NextResponse.json({ ok: true, chapters });
}

// POST: Upload chapter text (frontend already extracts PDF text)
export async function POST(req: Request) {
  try {
    const { studentClass, name, text } = await req.json();
    if (!name || !text) return NextResponse.json({ ok: false, error: "name + text needed" }, { status: 400 });
    const cls = studentClass || "Class 7";
    const clean = String(text).slice(0, 30000); // 30k chars per chapter, enough for 1 chapter
    await redis.set(`${keyFor(cls)}:${name}`, clean);
    await redis.sadd(keyFor(cls), name);
    await redis.expire(`${keyFor(cls)}:${name}`, 90 * 24 * 3600); // 90 days
    return NextResponse.json({ ok: true, name, chars: clean.length });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

// DELETE: Remove one chapter
export async function DELETE(req: Request) {
  const { studentClass, name } = await req.json();
  const cls = studentClass || "Class 7";
  await redis.srem(keyFor(cls), name);
  await redis.del(`${keyFor(cls)}:${name}`);
  return NextResponse.json({ ok: true });
}
