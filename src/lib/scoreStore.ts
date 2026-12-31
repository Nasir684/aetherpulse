// src/lib/scoreStore.ts
export type ScoreEntry = {
  title: string;
  score: number;
  total: number;
  weak: string[];
  date: string;
};

const KEY = "aether_scores";

export function saveScore(entry: ScoreEntry) {
  try {
    const all = loadScores();
    all.unshift(entry);
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, 50)));
  } catch {}
}

export function loadScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function weakTopics(): string[] {
  const counts: Record<string, number> = {};
  loadScores().forEach((s) => s.weak.forEach((w) => { counts[w] = (counts[w] || 0) + 1; }));
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([w]) => w).slice(0, 5);
}
