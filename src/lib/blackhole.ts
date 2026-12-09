import type { BlackHoleResult } from "@/types";

// Offline fallback ONLY. Never pretend this is AI.
// Used when AI_API_KEY missing / API fails. UI must show "Offline".
export function localBlackHole(input: string): BlackHoleResult {
  const clean = input.trim().slice(0, 1000);
  return {
    answer: `Offline analysis of: "${clean.slice(0, 120)}" — AI is not connected. This is a local structure to show the format, not a real evidence check.`,
    claims: [
      { claim: clean.slice(0, 140), evidence: "None", sourceNote: "No source provided. Need source to check." },
      { claim: "This claim needs a source and a counter-view.", evidence: "Weak", sourceNote: "Reasoning only, no web search in V1." },
    ],
    confidence: 35,
    counterView: "The strongest opposite view cannot be verified offline. Ask: what would make this claim false?",
    unknown: "Whether the claim is supported, who said it, and when.",
    nextStep: "Add the Gemini key in Vercel to get a real Black Hole analysis, or paste the source link/text.",
    usedMemory: [],
  };
}
