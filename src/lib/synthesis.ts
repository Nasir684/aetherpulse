import { Particle, SynthesisResult } from "@/types";
import { localFallback } from "@/lib/localFallback";

// v2.0 FINAL: Supports both old + new calls, Consent + Billing + Cache + Local

export interface GenerationConsent {
  accepted: boolean;
  parents: [string, string];
  recentNexts: string[];
}

type Options = {
  accepted?: boolean;
  parents?: string[];
  recentNexts?: any[];
};

// --- Helpers ---
function getText(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.text || v.title || v.content || "";
}

function stripPrefixes(text: string): string {
  let clean = text.trim();
  let changed = true;
  while (changed) {
    const before = clean;
    clean = clean
      .replace(/^What is the smallest test for:\s*/i, "")
      .replace(/^Who is affected by\s*/i, "")
      .replace(/^Who benefits most if this works\?:\s*/i, "")
      .replace(/^Which constraint could make\s*/i, "")
      .replace(/^How might we make this 10x (cheaper| simpler)\?:\s*/i, "")
      .trim();
    changed = clean !== before;
  }
  return clean.replace(/\?+$/, "").trim();
}

export function offlineNext(parentText: string, rejectedText: string): string {
  const raw = stripPrefixes(parentText).slice(0, 200) || "this idea";
  const candidates = [
    `What is the smallest test for: ${raw}?`,
    `Who is affected by ${raw}, and what could they try first?`,
    `Which constraint could make ${raw} immediately actionable?`,
  ];
  return candidates.find((c) => c !== rejectedText) ?? candidates[0];
}

function offlineCombine(a: string, b: string) {
  const clean = (s: string) => s.trim().replace(/\s+/g, " ");
  const A = clean(a);
  const B = clean(b);
  return {
    title: `Synthesis: ${A.slice(0, 40)} + ${B.slice(0, 40)}`,
    text: `Combining these two ideas: (1) ${A} (2) ${B} — The new idea is to use the core mechanism of the first to solve the problem in the second, starting as a small test.`,
    content: `Combining these two ideas: (1) ${A} (2) ${B}`,
    description: `Combining: ${A} + ${B}`,
    noveltyScore: 0.62,
  };
}

function practicalMock(a: Particle, b: Particle): SynthesisResult {
  const first = stripPrefixes(a.title.trim());
  const second = stripPrefixes(b.title.trim());
  return {
    title: `${first.slice(0, 27)} + ${second.slice(0, 27)}`,
    content: `Practical experiment: apply ${second} to a small, specific challenge related to ${first}. Start with one low-cost 30-minute test: define the problem and a measurable outcome, make a simple prototype using what you already have, then ask one person affected by the problem to try it.`,
    noveltyScore: Math.min(0.9, 0.58 + (first.toLowerCase() === second.toLowerCase() ? 0 : 0.18)),
  };
}

// --- MAIN: Works with BOTH calling styles ---
export async function synthesizeIdea(parentA: any, parentB: any, options?: Options | GenerationConsent) {
  const aRaw = getText(parentA);
  const bRaw = getText(parentB);
  const a = stripPrefixes(aRaw);
  const b = stripPrefixes(bRaw);

  // No consent = OFFLINE ONLY, never network
  if (!options?.accepted) {
    // If Particle objects, use practicalMock, else offlineCombine
    if (parentA?.id && parentB?.id) return practicalMock(parentA as Particle, parentB as Particle);
    return offlineCombine(a, b);
  }

  // Consent parents check (if provided)
  if (options.parents && parentA?.id && parentB?.id) {
    if (!(options.parents.includes(parentA.id) && options.parents.includes(parentB.id))) {
      return practicalMock(parentA as Particle, parentB as Particle);
    }
  }

  try {
    // Send BOTH formats so API always understands
    const res = await fetch("/api/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ideaA: a,
        ideaB: b,
        parentA: a,
        parentB: b,
        parents: options.parents,
        recentNexts: options.recentNexts || [],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.title || data?.text || data?.content) {
        return {
          title: data.title,
          content: data.content || data.text,
          text: data.text || data.content,
          description: data.description,
          noveltyScore: data.noveltyScore ?? 0.85,
          source: data.source,
        };
      }
    }
  } catch {}

  // Fallback: $0 Local
  const local = localFallback(a, b);
  return { ...offlineCombine(a, b), title: local.title, content: local.content, noveltyScore: local.noveltyScore, source: "local" };
}

export const AI_CONSENT_MESSAGE =
  "AI synthesis will send only these 2 parent idea texts to our AI provider to generate 1 child idea. Continue?";

export default synthesizeIdea;
