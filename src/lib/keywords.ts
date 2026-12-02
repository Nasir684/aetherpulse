// v1.8 — Keyword extraction + explainable ranking
// Used by: store addParticle, IdeaCard, ControlPanel relevance score

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that",
  "what", "how", "why", "has", "have", "will", "should",
  "are", "was", "were", "been", "being", "your", "you",
  "our", "their", "they", "them", "then", "than",
  "about", "into", "over", "under", "after", "before",
]);

export function extractKeywords(text: string): string[] {
  if (!text) return [];

  const normalized = text
    .normalize("NFKC") // v1.8: Unicode normalization — Urdu / Pashto safe
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " "); // keep letters + numbers, any language

  const unique = new Set<string>();

  for (const word of normalized.split(/\s+/)) {
    if (word.length > 2 && !STOP_WORDS.has(word)) {
      unique.add(word);
    }
    if (unique.size >= 12) break;
  }

  return Array.from(unique);
}

export function relevanceScore(
  typedKeywords: string[],
  galaxyKeywords: string[]
): { score: number; matches: number } {
  if (typedKeywords.length === 0) {
    return { score: 0, matches: 0 };
  }

  // FIXED: was `value.toLower()` + missing `)` in Copilot paste
  const available = new Set(galaxyKeywords.map((value) => value.toLowerCase()));

  const matches = typedKeywords.filter((keyword) =>
    available.has(keyword.toLowerCase())
  ).length;

  return {
    matches,
    score: Math.round((matches / typedKeywords.length) * 100),
  };
}
