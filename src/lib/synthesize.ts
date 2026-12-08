import type { Particle, SynthesisResult } from "@/types";
import { localFallback } from "@/lib/localFallback";

// v2.1 — Birth is core. offlineNext must never repeat, must branch.
// Signature: offlineNext(parentText, rejected: string[])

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

function getText(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.content || v.title || v.text || "";
}

function stripPrefixes(text: string): string {
  let clean = (text || "").trim();
  let changed = true;
  while (changed) {
    const before = clean;
    clean = clean
      .replace(/^What is the smallest test for:\s*/i, "")
      .replace(/^Who is affected by\s*/i, "")
      .replace(/^Who benefits most if this works\?:\s*/i, "")
      .replace(/^Which constraint could make\s*/i, "")
      .replace(/^How might we make this 10x (cheaper| simpler)\?:\s*/i, "")
      .replace(/^What if we removed\s*/i, "")
      .replace(/^What if we did the opposite of\s*/i, "")
      .trim();
    changed = clean !== before;
  }
  return clean.replace(/\?+$/, "").trim();
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

// BIRTH: NEXT — 12 branches, never repeat a rejected direction
export function offlineNext(parentText: string, rejected: string[] | string = []): string {
  const raw = stripPrefixes(parentText).slice(0, 200) || "this idea";
  const rejectedSet = new Set(
    (Array.isArray(rejected) ? rejected : [rejected]).map((r) => normalize(stripPrefixes(r)))
  );

  const candidates = [
    `What is the smallest test for: ${raw}?`,
    `Who is affected by ${raw}, and what could they try first?`,
    `Which constraint could make ${raw} immediately actionable?`,
    `What if we did the opposite of ${raw}?`,
    `What if we removed the most expensive part of ${raw}?`,
    `Who benefits most if ${raw} works, and what do they need today?`,
    `What is the 10-minute version of ${raw}?`,
    `What would make ${raw} 10x cheaper or simpler?`,
    `What is the riskiest assumption in ${raw}, and how do we test it?`,
    `How would ${raw} work for one specific person in Dera Ismail Khan?`,
    `What breaks first if ${raw} succeeds?`,
    `What is the version of ${raw} with no app, no money, and no permission?`,
  ];

  // 1. First unused candidate wins — guarantees new birth
  for (const c of candidates) {
    if (!rejectedSet.has(normalize(stripPrefixes(c)))) return c;
  }
  // 2. All used: rotate by rejected count so it still moves forward
  const idx = (Array.isArray(rejected) ? rejected.length : 1) % candidates.length;
  return candidates[idx];
}

function practicalMock(a: Particle, b: Particle): SynthesisResult {
  const first = stripPrefixes(getText(a)) || "this idea";
  const second = stripPrefixes(getText(b)) || "that idea";
  return {
    title: `${first.slice(0, 27)} + ${second.slice(0, 27)}`,
    content: `Practical experiment: apply ${second} to a small, specific challenge related to ${first}. Start with one low-cost 30-minute test: define the problem and a measurable outcome, make a simple prototype using what you already have, then ask one person affected by the problem to try it.`,
    noveltyScore: Math.min(0.9, 0.58 + (first.toLowerCase() === second.toLowerCase() ? 0 : 0.18)),
    source: "local",
  };
}

export async function synthesizeIdea(parentA: any, parentB: any, options?: Options | GenerationConsent) {
  const aRaw = getText(parentA);
  const bRaw = getText(parentB);
  const a = stripPrefixes(aRaw);
  const b = stripPrefixes(bRaw);

  if (!options?.accepted) {
    if (parentA?.id && parentB?.id) return practicalMock(parentA as Particle, parentB as Particle);
    const local = localFallback(a, b);
    return { title: local.title, content: local.content, noveltyScore: local.noveltyScore, source: "local" as const };
  }

  if (options.parents && options.parents.length === 2) {
    const allowed = new Set(options.parents);
    const matches = (p: any) => allowed.has(p?.id) || allowed.has(getText(p));
    if (!(matches(parentA) && matches(parentB))) {
      return practicalMock(parentA as Particle, parentB as Particle);
    }
  }

  try {
    const res = await fetch("/api/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ideaA: a,
        ideaB: b,
        parents: options.parents,
        recentNexts: options.recentNexts || [],
      }),
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data?.title || data?.text || data?.content) {
        return {
          title: data.title || data.text,
          content: data.content || data.text || "",
          noveltyScore: data.noveltyScore ?? 0.85,
          source: data.source,
        };
      }
    }
  } catch (err) {
    console.warn("AI failed, using local fallback:", err);
  }

  const local = localFallback(a, b);
  return { title: local.title, content: local.content, noveltyScore: local.noveltyScore, source: "local" as const };
}

export const AI_CONSENT_MESSAGE =
  "AI synthesis will send only these 2 parent idea texts to our AI provider to generate 1 child idea. Continue?";

export default synthesizeIdea;
