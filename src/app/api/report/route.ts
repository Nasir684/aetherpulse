// src/app/api/report/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";

export async function GET(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student") || "Student";
  const type = req.nextUrl.searchParams.get("type") || "daily";
  const date = req.nextUrl.searchParams.get("date") || new Date().toDateString();
  const cachedRaw = await redis.get(keys.report(student, type, date));
  const cached = typeof cachedRaw === "string" ? cachedRaw : (cachedRaw as any);
  if (cached) return NextResponse.json({ report: typeof cached === "string" ? cached : JSON.stringify(cached), cached: true });
  return NextResponse.json({ report: null, cached: false });
}

export async function POST(req: NextRequest) {
  const { student, type, date, report } = await req.json();
  if (!student || !report) return NextResponse.json({ error: "Missing" }, { status: 400 });
  const key = keys.report(student, type || "daily", date || new Date().toDateString());
  const ttl = type === "weekly" ? 604800 : 86400;
  await redis.set(key, report, { ex: ttl });
  return NextResponse.json({ ok: true });
}
