export const AI_CONSENT_MESSAGE =
  "AI synthesis will send only these 2 parent idea texts to our AI provider to generate 1 child idea. Continue?";

type Options = {
  accepted?: boolean;
  parents?: string[];
  recentNexts?: any[];
};

function getText(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.text || v.title || v.content || "";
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
  };
}

export async function synthesizeIdea(parentA: any, parentB: any, options?: Options) {
  const a = getText(parentA);
  const b = getText(parentB);

  // Only try AI if user accepted consent
  if (options?.accepted) {
    try {
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentA: a,
          parentB: b,
          parents: options.parents,
          recentNexts: options.recentNexts,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.title || data?.text || data?.content) return data;
      }
    } catch {}
  }

  return offlineCombine(a, b);
}

export default synthesizeIdea;
