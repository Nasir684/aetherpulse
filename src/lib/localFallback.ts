const TEMPLATES = [
  (a: string, b: string) => `7-Day Test: Use ${a} to improve ${b} every morning. Track 1 number daily. On Day 7, keep what worked.`,
  (a: string, b: string) => `Reverse It: Do ${b} first, then use ${a} to fix the biggest problem.`,
  (a: string, b: string) => `1% Combo: Add 10 minutes of ${a} to your ${b} routine. Small, daily.`,
  (a: string, b: string) => `Teach It: Explain ${a} using ${b} as an example to a friend in 1 minute.`,
  (a: string, b: string) => `Constraint Challenge: Do ${b} but you are ONLY allowed to use ${a}.`,
];

// FIX: Old hash was (lenA + lenB + charCodeAt(0)) % 5.
// That meant "AI + Physics" and "AI + Maths" (same lengths) always got the SAME template.
// And empty string = charCodeAt(0) = NaN = hash NaN = TEMPLATES[NaN] = crash.
// Now hashes the FULL text, so same ideas = same result, different ideas = different template.
function hashPair(a: string, b: string): number {
  const s = `${a}|${b}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0; // unsigned, never NaN / negative
  }
  return h % TEMPLATES.length;
}

export function localFallback(ideaA: string, ideaB: string) {
  const a = (ideaA || "").trim().slice(0, 80) || "this idea";
  const b = (ideaB || "").trim().slice(0, 80) || "that idea";
  const hash = hashPair(a, b);
  return {
    title: `${a} × ${b}`,
    content: TEMPLATES[hash](a, b),
    noveltyScore: 0.55 + hash * 0.08,
    source: "local" as const,
    cost: 0,
  };
    }
