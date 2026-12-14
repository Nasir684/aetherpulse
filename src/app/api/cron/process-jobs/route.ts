// Vercel Cron hits this every 5 min - The Persistent Worker
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { processOneJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // Vercel free allows 60s

export async function GET(req: Request) {
  // Protect cron - only Vercel can call it
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    // Allow in dev, block in prod if secret set
    if (process.env.CRON_SECRET) return NextResponse.json({ ok: false }, { status: 401 });
  }

  const pending = await redis.smembers("aether:jobs:pending");
  if (!pending.length) return NextResponse.json({ ok: true, processed: 0 });

  // Process max 3 per run (to stay in 60s limit)
  const results = [];
  for (const id of pending.slice(0, 3)) {
    const job = await processOneJob(id);
    results.push(job?.id);
  }
  return NextResponse.json({ ok: true, processed: results.length, ids: results });
}
