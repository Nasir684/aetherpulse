// src/lib/tavily.ts - Real Search + Proof for Aether - LIVE MODE
export async function searchTavily(query: string) {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return null;
  const isLive = /today|aaj|live|score|latest|news|abhi|current/i.test(query);
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({
        query,
        search_depth: isLive ? "advanced" : "basic",
        max_results: 5,
        include_answer: true,
        // For live questions, only today's news, not 2024
        time_range: isLive ? "day" : undefined,
        topic: isLive ? "news" : "general",
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      answer: data.answer || "",
      sources: (data.results || []).slice(0, 3).map((r: any) => ({
        title: r.title,
        url: r.url,
        content: r.content?.slice(0, 300),
      })),
    };
  } catch {
    return null;
  }
}
