import { Particle, SynthesisResult } from "@/types";

const MOCK_TEMPLATES = [
  {
    title: (a: string, b: string) => `Fusion of ${a} x ${b}`,
    content: (a: string, b: string) =>
      `A novel synthesis that combines the core essence of "${a}" with the dynamics of "${b}". This creates an emergent concept that neither parent fully contains.`,
  },
  {
    title: (a: string, b: string) => `The ${a} - ${b} Bridge`,
    content: (a: string, b: string) =>
      `An unexpected connection discovered between "${a}" and "${b}". The collision revealed a hidden pathway that opens new possibilities.`,
  },
  {
    title: (a: string, b: string) => `${a} Reimagined through ${b}`,
    content: (a: string, b: string) =>
      `Taking the foundation of "${a}" and refracting it through the lens of "${b}" produces a completely fresh perspective and potential application.`,
  },
  {
    title: (a: string, b: string) => `Emergent: ${a.slice(0, 12)} + ${b.slice(0, 12)}`,
    content: (a: string, b: string) =>
      `High-energy collision between these two ideas generated a higher-order concept. The result feels both inevitable and surprising.`,
  },
];

function mockSynthesize(a: Particle, b: Particle): SynthesisResult {
  const template =
    MOCK_TEMPLATES[Math.floor(Math.random() * MOCK_TEMPLATES.length)];

  const title = template.title(a.title, b.title);
  const content = template.content(a.title, b.title);

  // PRODUCTION novelty: stricter, based on difference
  // Similar titles = low novelty, Different charges = high novelty
  const titleDiff = a.title.toLowerCase() === b.title.toLowerCase() ? 0 : 0.15;
  const chargeDiff = Math.abs(a.charge - b.charge) * 0.15;
  const randomPart = Math.random() * 0.3;
  const noveltyScore = Math.min(0.95, 0.45 + titleDiff + chargeDiff + randomPart);

  return { title, content, noveltyScore };
}

export async function synthesizeIdea(
  a: Particle,
  b: Particle
): Promise<SynthesisResult> {
  const apiKey = process.env.NEXT_PUBLIC_AI_API_KEY;
  const baseUrl =
    process.env.NEXT_PUBLIC_AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.NEXT_PUBLIC_AI_MODEL || "gpt-4o-mini";

  if (apiKey) {
    try {
      const prompt = `You are an idea synthesis engine. Two concepts just collided in a knowledge physics simulation.

Concept A: "${a.title}"
${a.content}

Concept B: "${b.title}"
${b.content}

Create a genuinely NEW idea that emerges from their collision. It should feel like a natural but non-obvious child of both parents.

Respond ONLY with valid JSON in this exact shape:
{
  "title": "short evocative title (max 60 chars)",
  "content": "2-3 sentence description of the new idea",
  "noveltyScore": 0.0 to 1.0
}`;

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.9,
          max_tokens: 300,
        }),
      });

      if (!res.ok) throw new Error("AI request failed");

      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

      return {
        title: parsed.title || "Untitled Synthesis",
        content: parsed.content || "A new idea was born.",
        noveltyScore: Math.min(1, Math.max(0, parsed.noveltyScore ?? 0.7)),
      };
    } catch (err) {
      console.warn("AI synthesis failed, falling back to mock:", err);
      return mockSynthesize(a, b);
    }
  }

  return mockSynthesize(a, b);
          }
