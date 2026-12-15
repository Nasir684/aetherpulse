// src/lib/tavily.ts - Real Search + Proof for Aether
export async function searchTavily(query: string) {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({
        query,
        search_depth: "basic",
        max_results: 3,
        include_answer: true,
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
