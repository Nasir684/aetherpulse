// v1.8 — Keyword extraction + explainable ranking
// Used by: store addParticle, IdeaCard, ControlPanel relevance score

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that",
  "what", "how", "why", "has", "have", "will", "should",
  "are", "was", "were", "been", "being", "your", "you",
  "our", "their", "they", "them", "then", "than",
  "about", "into", "over", "under", "after", "before",
  "a", "an", "is", "in", "on", "at", "to", "of", "it", "its",
]);

export function extractKeywords(text: string): string[] {
  if (!text) return [];

  const normalized = text
    .normalize("NFKC") // v1.8: Unicode normalization — Urdu / Pashto safe
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " "); // keep letters + numbers, any language

  // FIX: Old code did `if (unique.size >= 12) break` inside the loop.
  // That returned the FIRST 12 words, not the most important 12.
  // "the quick brown fox..." would return filler words if they came first.
  // Now counts frequency and returns top 12 by frequency.
  const counts = new Map<string, number>();

  for (const word of normalized.split(/\s+/)) {
    if (word.length > 2 && !STOP_WORDS.has(word)) {
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word]) => word);
}

export function relevanceScore(
  typedKeywords: string[],
  galaxyKeywords: string[]
): { score: number; matches: number } {
  if (typedKeywords.length === 0) {
    return { score: 0, matches: 0 };
  }

  const available = new Set(galaxyKeywords.map((value) => value.toLowerCase()));

  // FIX: Old code counted duplicates. Typing "ai ai ai ai" = 4 matches = 100% score.
  // Now dedupes typed keywords first.
  const uniqueTyped = Array.from(new Set(typedKeywords.map((k) => k.toLowerCase())));

  const matches = uniqueTyped.filter((keyword) =>
    available.has(keyword)
  ).length;

  return {
    matches,
    score: Math.round((matches / uniqueTyped.length) * 100),
  };
  }
