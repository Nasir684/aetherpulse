// src/lib/ai/synthesize.ts

export type SynthesisResult = {
  title: string;
  content: string;
  noveltyScore: number;
  source: string;
};

export function synthesizeIdeas(ideaA: string, ideaB: string): SynthesisResult {
  const a = (ideaA || "").trim();
  const b = (ideaB || "").trim();

  const title = `Combine: ${a.slice(0, 40)} + ${b.slice(0, 40)}`;

  const content = [
    `Experiment: Combine "${a}" with "${b}".`,
    `Step 1: Take the simplest part of the first idea and test it in 1 day.`,
    `Step 2: Add one element from the second idea and measure what changes.`,
    `Step 3: Keep only what saves time, money, or effort.`,
    `Success = one small test done in 1 week, not a perfect product.`,
  ].join("\n");

  return {
    title,
    content,
    noveltyScore: 0.6,
    source: "local",
  };
}

export function localFallback(ideaA: string, ideaB: string): SynthesisResult {
  return synthesizeIdeas(ideaA, ideaB);
}
