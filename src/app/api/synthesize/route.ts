import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

// --- 1. Tavily = Grok-like real web search (needs TAVILY_API_KEY) ---
async function tavilySearch(query: string) {
  const key = (process.env.TAVILY_API_KEY || "").trim();
  if (!key) return null;
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({ query, search_depth: "advanced", max_results: 5, include_answer: true }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const lines: string[] = [];
    const links: string[] = [];
    if (data.answer) lines.push(data.answer);
    for (const r of (data.results || []).slice(0, 5)) {
      if (r.title && r.content) lines.push(`${r.title}: ${r.content.slice(0, 400)}`);
      if (r.url) links.push(r.url);
    }
    return { text: lines.join("\n").slice(0, 3000), links: [...new Set(links)].slice(0, 5) };
  } catch { return null; }
}

// --- 2. Multi-source free fallback: Wikipedia + HackerNews + OpenAlex ---
async function multiSearch(query: string) {
  const q = encodeURIComponent(query.slice(0, 200));
  const lines: string[] = [];
  const links: string[] = [];

  const jobs = [
    // Wikipedia
    (async () => {
      try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&format=json&origin=*&srlimit=3`, { headers: { "User-Agent": "AetherPulse/1.0" }, signal: AbortSignal.timeout(8000) });
        const d = await res.json();
        for (const r of (d?.query?.search || []).slice(0, 2)) {
          const snippet = (r.snippet || "").replace(/<[^>]*>/g, "");
          if (r.title && snippet) lines.push(`[Wikipedia - ${r.title}]: ${snippet}`);
          if (r.title) links.push(`https://en.wikipedia.org/wiki/${encodeURIComponent(r.title.replace(/ /g, "_"))}`);
        }
        // Full summary of top hit
        if (d?.query?.search?.[0]?.title) {
          const w = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(d.query.search[0].title)}`, { signal: AbortSignal.timeout(8000) });
          if (w.ok) { const wd = await w.json(); if (wd.extract) lines.unshift(`[Wikipedia Summary]: ${wd.extract}`); }
        }
      } catch {}
    })(),
    // HackerNews - tech / news / startups discussion
    (async () => {
      try {
        const res = await fetch(`https://hn.algolia.com/api/v1/search?query=${q}&tags=story&hitsPerPage=3`, { signal: AbortSignal.timeout(8000) });
        const d = await res.json();
        for (const h of (d?.hits || []).slice(0, 2)) {
          if (h.title) lines.push(`[HackerNews - ${h.title}]: ${h.url || ""}`);
          if (h.url) links.push(h.url);
        }
      } catch {}
    })(),
    // OpenAlex - science / papers / research
    (async () => {
      try {
        const res = await fetch(`https://api.openalex.org/works?search=${q}&per-page=3`, { signal: AbortSignal.timeout(8000) });
        const d = await res.json();
        for (const w of (d?.results || []).slice(0, 2)) {
          const title = w.display_name || "";
          const abs = w.abstract_inverted_index ? Object.keys(w.abstract_inverted_index).slice(0, 30).join(" ") : "";
          if (title) lines.push(`[Research - ${title}]: ${abs.slice(0, 300)}`);
          if (w.doi) links.push(`https://doi.org/${w.doi.replace("https://doi.org/", "")}`);
        }
      } catch {}
    })(),
  ];
  await Promise.allSettled(jobs);
  return { text: lines.join("\n").slice(0, 3000), links: [...new Set(links)].slice(0, 5) };
}

async function webSearch(query: string) {
  const tavily = await tavilySearch(query);
  if (tavily && tavily.text) return { ...tavily, source: "tavily" };
  const multi = await multiSearch(query);
  return { ...multi, source: "multi" };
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

    const search = await webSearch(a);
    const model = "gemini-3.5-flash-lite";
    const prompt = `You are AetherPulse Black Hole. Analyze this claim using WEB EVIDENCE below. Do NOT just agree. If evidence is weak, say so. Cite what the evidence supports. Evidence comes from multiple sources (Wikipedia, HackerNews, Research, Web).

Claim: ${a}
User context: ${b || "None"}
Web evidence (${search.source}):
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
