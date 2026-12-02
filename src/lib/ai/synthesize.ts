import { Particle, SynthesisResult } from "@/types";

// v1.8: NO automatic AI call. AI only after explicit modal consent.
// Without consent, use offlineNext() only.

// ---- v1.8 Consent type ----
export interface GenerationConsent {
  accepted: boolean;
  parents: [string, string]; // parent IDs user confirmed
  recentNexts: string[]; // to avoid repeating rejected directions
}

// ---- FIXED: strip old prefixes so they never stack ----
function stripPrefixes(text: string): string {
  let clean = text.trim();
  // Keep stripping until no prefix left - handles 3x stacked case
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
  // Also remove trailing ? added by previous generation
  clean = clean.replace(/\?+$/, "").trim();
  return clean;
}

// ---- v1.8 Offline templates (used in store nextParticle) ----
export function offlineNext(parentText: string, rejectedText: string): string {
  const raw = stripPrefixes(parentText).slice(0, 200) || "this idea";
  const clean = raw;
  const candidates = [
    `What is the smallest test for: ${clean}?`,
    `Who is affected by ${clean}, and what could they try first?`,
    `Which constraint could make ${clean} immediately actionable?`,
  ];
  return candidates.find((c) => c !== rejectedText) ?? candidates[0];
}

// ---- Old practicalMock kept, but WITHOUT charge (charge removed in v1.8) ----
function practicalMock(a: Particle, b: Particle): SynthesisResult {
  const first = stripPrefixes(a.title.trim());
  const second = stripPrefixes(b.title.trim());
  const title = `${first.slice(0, 27)} + ${second.slice(0, 27)}`;
  const content = `Practical experiment: apply ${second} to a small, specific challenge related to ${first}. Start with one low-cost 30-minute test: define the problem and a measurable outcome, make a simple prototype using what you already have, then ask one person affected by the problem to try it. Keep what works, note what fails, and decide the next step from that feedback.`;
  const titleDiff = first.toLowerCase() === second.toLowerCase() ? 0 : 0.18;
  // REMOVED: chargeDiff — charge no longer exists in v1.8
  return {
    title,
    content,
    noveltyScore: Math.min(0.9, 0.58 + titleDiff),
  };
}

// ---- v1.8: synthesizeIdea now REQUIRES consent + calls SERVER ----
export async function synthesizeIdea(
  a: Particle,
  b: Particle,
  consent?: GenerationConsent
): Promise<SynthesisResult> {
  // Rule: If no consent or consent.accepted === false → NEVER call network.
  // Return offline mock only.
  if (!consent || !consent.accepted) {
    return practicalMock(a, b);
  }

  // Optional: verify parents match consent
  if (
    consent.parents &&
    !(consent.parents.includes(a.id) && consent.parents.includes(b.id))
  ) {
    console.warn("Consent parents do not match requested parents. Using offline fallback.");
    return practicalMock(a, b);
  }

  try {
    const res = await fetch("/api/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        a: { title: a.title, content: a.content },
        b: { title: b.title, content: b.content },
      }),
    });
    const data = await res.json();
    if (!data.title || data.error) return practicalMock(a, b);
    return {
      title: data.title,
      content: data.content,
      noveltyScore: data.noveltyScore,
    };
  } catch (err) {
    console.warn("AI synthesis failed, using practical fallback:", err);
    return practicalMock(a, b);
  }
}

// Helper for UI modal text — use this exact string in your consent modal
export const AI_CONSENT_MESSAGE =
  "This will send your 2 parent texts to AI to generate a child. Continue?";
