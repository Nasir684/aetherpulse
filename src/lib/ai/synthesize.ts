import { Particle, SynthesisResult } from "@/types";
import { localFallback } from "@/lib/localFallback";

// v1.9: Consent + Cache + Billing Guard + Local Fallback
// Rule: No consent = NEVER call network. Only offline.

export interface GenerationConsent {
  accepted: boolean;
  parents: [string, string];
  recentNexts: string[];
}

function getText(p: Particle): string {
  return (p as any).content || (p as any).title || (p as any).text || "";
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

function practicalMock(a: Particle, b: Particle): SynthesisResult {
  const first = stripPrefixes(getText(a));
  const second = stripPrefixes(getText(b));
  const title = `${first.slice(0, 27)} + ${second.slice(0, 27)}`;
  const content = `Practical experiment: apply ${second} to a small, specific challenge related to ${first}. Start with one low-cost 30-minute test: define the problem and a measurable outcome, make a simple prototype using what you already have, then ask one person affected by the problem to try it. Keep what works, note what fails, and decide the next step from that feedback.`;
  const titleDiff = first.toLowerCase() === second.toLowerCase() ? 0 : 0.18;
  return {
    title,
    content,
    noveltyScore: Math.min(0.9, 0.58 + titleDiff),
  };
}

export async function synthesizeIdea(
  a: Particle,
  b: Particle,
  consent?: GenerationConsent
): Promise<SynthesisResult> {
  // 1. NO CONSENT = OFFLINE ONLY, NEVER NETWORK
  if (!consent || !consent.accepted) {
    return practicalMock(a, b);
  }

  // 2. Parents must match consent — accept id OR text, because callers pass both forms.
  // FIX: Old code only checked ids. If caller stored titles in consent.parents, it always failed and fell back to offline even after user consented.
  if (consent.parents && consent.parents.length === 2) {
    const allowed = new Set(consent.parents);
    const matches = (p: Particle) => allowed.has(p.id) || allowed.has(getText(p));
    if (!(matches(a) && matches(b))) {
      console.warn("Consent parents mismatch. Using offline fallback.");
      return practicalMock(a, b);
    }
  }

  // 3. CALL SAFE API - matches new /api/synthesize format
  try {
    const res = await fetch("/api/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ideaA: stripPrefixes(getText(a)),
        ideaB: stripPrefixes(getText(b)),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!data.title || data.error) return practicalMock(a, b);
    return {
      title: data.title,
      content: data.content,
      noveltyScore: data.noveltyScore ?? 0.85,
    };
  } catch (err) {
    console.warn("AI failed, using local fallback:", err);
    const local = localFallback(
      stripPrefixes(getText(a)),
      stripPrefixes(getText(b))
    );
    return {
      title: local.title,
      content: local.content,
      noveltyScore: local.noveltyScore,
    };
  }
}

export const AI_CONSENT_MESSAGE =
  "This will send your 2 parent texts to AI to generate a child. Continue?";
