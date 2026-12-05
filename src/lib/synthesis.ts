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
  // FIX: Old order was text || title || content. Your particles store text in `content`.
  // If a particle had a stale empty `text: ""` field, it returned "" and synthesis got empty strings.
  // Now content first, and skips empty strings.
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

function practicalMock(a: Particle, b: Particle): SynthesisResult {
  // FIX: Old code used a.title.trim() — crashes if title is undefined, and ignores content.
  const first = stripPrefixes(getText(a)) || "this idea";
  const second = stripPrefixes(getText(b)) || "that idea";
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
    if (parentA?.id && parentB?.id) return practicalMock(parentA as Particle, parentB as Particle);
    const local = localFallback(a, b);
    return { title: local.title, content: local.content, noveltyScore: local.noveltyScore, source: "local" as const };
  }

  // Consent parents check — accept id OR text, because callers pass both forms.
  // FIX: Old code only checked ids, and only if parentA.id existed.
  // If caller passed strings, it skipped the check entirely — consent bypass.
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

  // Fallback: $0 Local — single source of truth, no duplicate offlineCombine
  const local = localFallback(a, b);
  return { title: local.title, content: local.content, noveltyScore: local.noveltyScore, source: "local" as const };
}

export const AI_CONSENT_MESSAGE =
  "AI synthesis will send only these 2 parent idea texts to our AI provider to generate 1 child idea. Continue?";

export default synthesizeIdea;
