import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { prompt, image } = await req.json().catch(() => ({}));
    if (!prompt || !image) return NextResponse.json({ ok: false, error: "MISSING" }, { status: 400 });

    const base64 = String(image).replace(/^data:image\/[a-z]+;base64,/, "");
    const token = process.env.CLOUDFLARE_API_TOKEN;
    const account = process.env.CLOUDFLARE_ACCOUNT_ID;
    if (!token || !account) return NextResponse.json({ ok: false, error: "CLOUDFLARE_MISSING" }, { status: 500 });

    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/runwayml/stable-diffusion-v1-5-img2img`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          prompt: String(prompt).slice(0, 500) + ", high quality, clear, no text, no watermark",
          image_b64: base64,
          strength: 0.55,
          guidance: 7.5,
          num_steps: 20,
        }),
        signal: AbortSignal.timeout(50000),
      }
    );
    if (!r.ok) return NextResponse.json({ ok: false, error: `EDIT_FAIL_${r.status}` }, { status: 502 });

    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1000) return NextResponse.json({ ok: false, error: "EDIT_EMPTY" }, { status: 502 });

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { await redis.set(`aether:edit:${id}`, buf.toString("base64"), { ex: 604800 }); } catch {}

    return NextResponse.json({ ok: true, url: `/api/image-edit?id=${id}` });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "EDIT_FAILED" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  try {
    const cached = (await redis.get(`aether:edit:${id}`)) as string | null;
    if (cached) return new Response(Buffer.from(cached, "base64") as any, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
  } catch {}
  return new Response("Not found", { status: 404 });
}
