// FREE LOCAL FALLBACK - $0 cost, works offline, no API key needed
// Used when: Cache miss + Grok budget reached + API fails

const TEMPLATES = [
  (a: string, b: string) => `7-Day Test: Use ${a} to improve ${b} every morning. Track 1 number daily. On Day 7, keep what worked, drop what didn't.`,
  (a: string, b: string) => `Reverse It: Do ${b} first, then use ${a} to fix the biggest problem. Most people do it backwards.`,
  (a: string, b: string) => `1% Combo: Add 10 minutes of ${a} to your ${b} routine. Small, daily, no willpower needed.`,
  (a: string, b: string) => `Teach It: Explain ${a} using ${b} as an example to a friend. If you can't explain it in 1 minute, simplify it.`,
  (a: string, b: string) => `Constraint Challenge: Do ${b} but you are ONLY allowed to use ${a}. Constraints force creativity.`,
];

export function localFallback(ideaA: string, ideaB: string) {
  // Pick template based on ideas - same ideas = same result (acts like cache)
  const hash = (ideaA.length + ideaB.length + ideaA.charCodeAt(0)) % TEMPLATES.length;
  const content = TEMPLATES[hash](ideaA, ideaB);

  return {
    title: `${ideaA} × ${ideaB}`,
    content,
    noveltyScore: 0.55 + (hash * 0.08), // 55% - 87%
    source: "local",
    cost: 0,
  };
}
