// src/lib/cricket.ts - Real Live Cricket Score
export async function getLiveCricket() {
  const key = process.env.CRICAPI_KEY;
  if (!key) return "";
  try {
    const res = await fetch(`https://api.cricapi.com/v1/currentMatches?apikey=${key}&offset=0`, { cache: "no-store" });
    const data = await res.json();
    const matches = (data.data || []).slice(0, 5);
    if (!matches.length) return "No live matches right now.";
    return matches.map((m: any) => `${m.name} - ${m.status} - Score: ${(m.score || []).map((s: any) => `${s.inning}: ${s.r}/${s.w} (${s.o} overs)`).join(" | ")}`).join("\n");
  } catch { return ""; }
}
