// Frontend polls this every 10 sec
import { NextResponse } from "next/server";
import { getJob } from "@/lib/jobs";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  const job = await getJob(id);
  if (!job) return NextResponse.json({ ok: false, error: "Job not found" }, { status: 404 });
  return NextResponse.json({ ok: true, job });
}
