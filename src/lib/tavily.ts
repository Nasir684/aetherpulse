// src/lib/tavily.ts - Real Search + Proof for Aether - LIVE MODE

const BLOCKED_DOMAINS = [
  "youtube.com",
  "youtu.be",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "x.com",
  "twitter.com",
  "pinterest.com",
];

const BLOCKED_WORDS = [
  "horoscope",
  "rashifal",
  "astrology",
  "zodiac",
  "tarot",
  "numerology",
];

function isCleanSource(url: string, title: string) {
  const u = (url || "").toLowerCase();
  const t = (title || "").toLowerCase();
  if (BLOCKED_DOMAINS.some((d) => u.includes(d))) return false;
  if (BLOCKED_WORDS.some((w) => u.includes(w) || t.includes(w))) return false;
  return true;
}

export async function searchTavily(query: string) {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return null;
  const isLive = /today|aaj|aj ki|live|score|latest|news|khabar|khabren|abhi|current|taza/i.test(query);
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key.trim()}` },
      body: JSON.stringify({
        query,
        search_depth: isLive ? "advanced" : "basic",
        max_results: 8,
        include_answer: true,
        exclude_domains: BLOCKED_DOMAINS,
        // For live questions, only today's news, not 2024
        time_range: isLive ? "day" : undefined,
        topic: isLive ? "news" : "general",
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();

    const seen = new Set<string>();
    const sources = (data.results || [])
      .filter((r: any) => isCleanSource(r.url, r.title))
      .filter((r: any) => {
        try {
          const domain = new URL(r.url).hostname.replace("www.", "");
          if (seen.has(domain)) return false;
          seen.add(domain);
          return true;
        } catch {
          return false;
        }
      })
      .slice(0, 3)
      .map((r: any) => ({
        title: r.title,
        url: r.url,
        content: r.content?.slice(0, 300),
      }));

    return {
      answer: data.answer || "",
      sources,
    };
  } catch {
    return null;
  }
}
