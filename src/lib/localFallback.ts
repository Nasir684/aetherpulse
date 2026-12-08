// src/lib/localFallback.ts — v2.1
// Synthesis birth: 2 parents -> 1 child, $0, offline, deterministic.
// Same pair = same child (so you can re-find it). Different pair = different child.

import type { SynthesisResult } from "@/types";

type LocalResult = SynthesisResult & { cost: 0 };

const TEMPLATES = [
  (a: string, b: string) => `7-Day Test: Use ${a} to improve ${b} every morning. Track 1 number daily. On Day 7, keep what worked.`,
  (a: string, b: string) => `Reverse It: Do ${b} first, then use ${a} to fix the biggest problem.`,
  (a: string, b: string) => `1% Combo: Add 10 minutes of ${a} to your ${b} routine. Small, daily.`,
  (a: string, b: string) => `Teach It: Explain ${a} using ${b} as an example to a friend in 1 minute.`,
  (a: string, b: string) => `Constraint Challenge: Do ${b} but you are ONLY allowed to use ${a}.`,
  (a: string, b: string) => `Smallest Test: Pick one person affected by ${b}. Try ${a} with them for 30 minutes. Write down what happened.`,
  (a: string, b: string) => `Remove the App: Do ${b} with no app and no money. Use ${a} as the only tool. What breaks? Fix that one thing.`,
  (a: string, b: string) => `One Person Version: Forget scale. How would ${a} + ${b} help one specific person tomorrow?`,
  (a: string, b: string) => `Opposite Day: What if you did the opposite of ${a} while keeping ${b}? Would it still work? Test it once.`,
  (a: string, b: string) => `Cheap Prototype: Build ${b} in 1 hour using only what ${a} gives you. Show it to 1 person. Ask: what would you pay for this?`,
  (a: string, b: string) => `Daily Habit: Every evening, ask: did ${a} make ${b} better today? Yes / No / Why. 7 days, then decide.`,
  (a: string, b: string) => `First Customer: Who needs ${b} most? Offer them ${a} as the solution. If they say no, ask what they would say yes to.`,
];

function hashPair(a: string, b: string): number {
  const s = `${a.toLowerCase()}|${b.toLowerCase()}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h % TEMPLATES.length;
}

function clean(s: string, fallback: string): string {
  return (s || "").trim().replace(/\?+$/, "").slice(0, 80) || fallback;
}

export function localFallback(ideaA: string, ideaB: string): LocalResult {
  const a = clean(ideaA, "this idea");
  const b = clean(ideaB, "that idea");

  // Same idea + same idea is not synthesis — make it a deepening, not a copy
  if (a.toLowerCase() === b.toLowerCase()) {
    return {
      title: `${a} — deeper`,
      content: `Go deeper on ${a}. What is the smallest test that could prove it wrong in 30 minutes? Do that test, then write what you learned.`,
      noveltyScore: 0.45,
      source: "local" as const,
      cost: 0,
    };
  }

  const hash = hashPair(a, b);
  return {
    title: `${a} × ${b}`,
    content: TEMPLATES[hash](a, b),
    noveltyScore: 0.55 + hash * 0.03,
    source: "local" as const,
    cost: 0,
  };
}

export default localFallback;
