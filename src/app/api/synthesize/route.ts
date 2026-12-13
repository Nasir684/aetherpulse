import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 1000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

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

async function multiSearch(query: string) {
  const q = encodeURIComponent(query.slice(0, 200));
  const lines: string[] = [];
  const links: string[] = [];
  const jobs = [
    (async () => {
      try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&format=json&origin=*&srlimit=3`, { headers: { "User-Agent": "AetherPulse/1.0" }, signal: AbortSignal.timeout(8000) });
        const d = await res.json();
        for (const r of (d?.query?.search || []).slice(0, 2)) {
          const snippet = (r.snippet || "").replace(/<[^>]*>/g, "");
          if (r.title && snippet) lines.push(`[Wikipedia - ${r.title}]: ${snippet}`);
          if (r.title) links.push(`https://en.wikipedia.org/wiki/${encodeURIComponent(r.title.replace(/ /g, "_"))}`);
        }
        if (d?.query?.search?.[0]?.title) {
          const w = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(d.query.search[0].title)}`, { signal: AbortSignal.timeout(8000) });
          if (w.ok) { const wd = await w.json(); if (wd.extract) lines.unshift(`[Wikipedia Summary]: ${wd.extract}`); }
        }
      } catch {}
    })(),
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

    // ADDED: WEATHER SHORTCUT - Do NOT use Wikipedia / Tavily for weather. Use live Open-Meteo.
    const lower = a.toLowerCase();
    const isWeather = /rain|weather|temperature|barish|mausam|hot|cold|cloud/i.test(lower);
    if (isWeather) {
      let lat = 32.30, lon = 69.59, city = "Wana";
      if (/dera|d\.i\.khan|ismail/i.test(lower)) { lat = 31.83; lon = 70.90; city = "Dera Ismail Khan"; }
      if (/peshawar/i.test(lower)) { lat = 34.00; lon = 71.58; city = "Peshawar"; }
      if (/lahore/i.test(lower)) { lat = 31.54; lon = 74.34; city = "Lahore"; }
      if (/karachi/i.test(lower)) { lat = 24.86; lon = 67.00; city = "Karachi"; }
      if (/islamabad/i.test(lower)) { lat = 33.68; lon = 73.05; city = "Islamabad"; }
      try {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yStr = y.toISOString().slice(0, 10);
        const todayStr = new Date().toISOString().slice(0, 10);
        const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKarachi&start_date=${yStr}&end_date=${todayStr}`);
        const w = await wRes.json();
        const yRain = w?.daily?.precipitation_sum?.[0] ?? 0;
        const tRain = w?.daily?.precipitation_sum?.[1] ?? 0;
        const yTemp = w?.daily?.temperature_2m_max?.[0];
        const didRain = yRain > 0.5;
        return NextResponse.json({
          ok: true, source: "weather",
          title: didRain ? `Yes, it rained in ${city} yesterday.` : `No, it did not rain much in ${city} yesterday.`,
          description: `Live Weather for ${city}:\nYesterday rain: ${yRain} mm\nToday rain: ${tRain} mm\nYesterday max temp: ${yTemp}°C\n${didRain ? "Yes, rain was recorded." : "No significant rain was recorded."}`,
          firstStep: "Weather data is from live Open-Meteo, not Wikipedia.",
          experiment: "Check today's forecast the same way for tomorrow planning.",
          novelty: didRain ? 88 : 85,
          sources: [`Open-Meteo Live Weather - ${city}`, "https://open-meteo.com"],
          searched: true,
          weather: true,
        });
      } catch {}
    }

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || HARDCODED_KEY || "").trim();
    if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") return NextResponse.json({ ok: false, source: "error", error: "NO_API_KEY" }, { status: 500 });

    const search = await webSearch(a);
    const model = "gemini-3.5-flash-lite";
    const prompt = `You are AetherPulse Black Hole. Analyze this claim using WEB EVIDENCE below. Do NOT just agree. If evidence is weak, say so. Cite what the evidence supports. Evidence comes from multiple sources (Wikipedia, HackerNews, Research, Web).

KNOWN LOCAL FACTS (trusted, from app owner - use these when claim is about AetherPulse itself):
- AetherPulse is a private personal agent app built by Nasir Khan in 2026 at aetherpulse.wanalab.org.
- It has Galaxies, Memory, Missions, Chat and Black Hole truth mode.
- Nasir Khan is the inventor and builder of AetherPulse.
- If user asks about AetherPulse itself, use these facts + say public web evidence is still limited because it is new/private. Do NOT deny it exists. Do NOT say "no evidence Nasir invented it".
- For all OTHER claims (news, science, history, etc), ignore local facts and judge ONLY on web evidence. Be strict.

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

    // ADDED: Real confidence - If Gemini returns default 70, recalculate from evidence
    let finalNovelty = Number(parsed.novelty) || 70;
    if (finalNovelty === 70) {
      if (search.links.length >= 3) finalNovelty = 85;
      else if (search.links.length === 2) finalNovelty = 80;
      else if (search.links.length === 1) finalNovelty = 72;
      else finalNovelty = 35;
    }

    return NextResponse.json({
      ok: true, source: "ai", title: String(parsed.title || "Analysis").slice(0, 120),
      description: String(parsed.description || raw).slice(0, 1000),
      firstStep: String(parsed.firstStep || "").slice(0, 500),
      experiment: String(parsed.experiment || "").slice(0, 500),
      novelty: finalNovelty,
      sources: search.links,
      searched: search.text ? true : false,
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, source: "error", error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
