const TEMPLATES = [
  (a: string, b: string) => `7-Day Test: Use ${a} to improve ${b} every morning. Track 1 number daily. On Day 7, keep what worked.`,
  (a: string, b: string) => `Reverse It: Do ${b} first, then use ${a} to fix the biggest problem.`,
  (a: string, b: string) => `1% Combo: Add 10 minutes of ${a} to your ${b} routine. Small, daily.`,
  (a: string, b: string) => `Teach It: Explain ${a} using ${b} as an example to a friend in 1 minute.`,
  (a: string, b: string) => `Constraint Challenge: Do ${b} but you are ONLY allowed to use ${a}.`,
];
export function localFallback(ideaA: string, ideaB: string) {
  const hash = (ideaA.length + ideaB.length + ideaA.charCodeAt(0)) % TEMPLATES.length;
  return {
    title: `${ideaA} × ${ideaB}`,
    content: TEMPLATES[hash](ideaA, ideaB),
    noveltyScore: 0.55 + (hash * 0.08),
    source: "local",
    cost: 0,
  };
}
