import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

async function webSearch(query: string) {
  try {
    const q = encodeURIComponent(query.slice(0, 200));
    // DuckDuckGo Instant Answer - free, no key
    const res = await fetch(`https://api.duckduckgo.com/?q=${q}&format=json&no_html=1&skip_disambig=1`, {
      headers: { "User-Agent": "AetherPulse/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { text: "", links: [] as string[] };
    const data = await res.json();
    const lines: string[] = [];
    const links: string[] = [];
    if (data.AbstractText) { lines.push(data.AbstractText); if (data.AbstractURL) links.push(data.AbstractURL); }
    if (Array.isArray(data.RelatedTopics)) {
      for (const t of data.RelatedTopics.slice(0, 5)) {
        if (t.Text) lines.push(t.Text);
        if (t.FirstURL) links.push(t.FirstURL);
      }
    }
    // Wikipedia fallback
    if (lines.length < 2) {
      try {
        const w = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${q}`, { signal: AbortSignal.timeout(8000) });
        if (w.ok) {
          const wd = await w.json();
          if (wd.extract) lines.push(wd.extract);
          if (wd.content_urls?.desktop?.page) links.push(wd.content_urls.desktop.page);
        }
      } catch {}
    }
    return { text: lines.join("\n").slice(0, 2000), links: [...new Set(links)].slice(0, 5) };
  } catch {
    return { text: "", links: [] as string[] };
  }
}

function parseAI(raw: string, fallbackTitle: string) {
  const text = raw.trim();
  if (!text) return null;
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); } catch {}
  const m = text.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return { title: fallbackTitle.slice(0, 100), description: text.slice(0, 1000), firstStep: "Ask for the strongest counter-argument.", experiment: "Paste source text for deeper check.", novelty: 70 };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const a = clean(body.parentA || body.titleA || body.prompt || "");
    const b = clean(body.parentB || body.titleB || body.memory || "");
    if (!a) return NextResponse.json({ ok: false, source: "error", error: "MISSING_INPUT" }, { status: 400 });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || HARDCODED_KEY || "").trim();
    if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") return NextResponse.json({ ok: false, source: "error", error: "NO_API_KEY" }, { status: 500 });

    // 1. Web search FIRST
    const search = await webSearch(a);
    const model = "gemini-3.5-flash-lite";
    const prompt = `You are AetherPulse Black Hole. Analyze this claim using WEB EVIDENCE below. Do NOT just agree. If evidence is weak, say so. Cite what the evidence supports.

Claim: ${a}
User context: ${b || "None"}
Web evidence:
${search.text || "No web results found. Judge on general knowledge and say evidence is weak."}

Return ONLY JSON: {"title":"Short direct answer max 12 words","description":"2-3 sentences: what is supported, what is not, based on evidence","firstStep":"Strongest counter-view in 1-2 sentences","experiment":"What we don't know + one next step","novelty":70}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.5, maxOutputTokens: 500 } }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, source: "error", error: `AI_HTTP_${res.status}: ${t.slice(0, 400)}` }, { status: 502 });
    }
    const data = await res.json();
    const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (!raw) return NextResponse.json({ ok: false, source: "error", error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    const parsed = parseAI(raw, a);
    if (!parsed) return NextResponse.json({ ok: true, source: "ai", title: a.slice(0, 100), description: raw.slice(0, 1000), firstStep: "Ask for counter-argument.", experiment: "Paste source.", novelty: 70, sources: search.links });

    return NextResponse.json({
      ok: true, source: "ai", title: String(parsed.title || "Analysis").slice(0, 120),
      description: String(parsed.description || raw).slice(0, 1000),
      firstStep: String(parsed.firstStep || "").slice(0, 500),
      experiment: String(parsed.experiment || "").slice(0, 500),
      novelty: Number(parsed.novelty) || 70,
      sources: search.links,
      searched: search.text ? true : false,
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
      }
