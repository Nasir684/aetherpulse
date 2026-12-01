import { Particle, SynthesisResult } from "@/types";

function practicalMock(a: Particle, b: Particle): SynthesisResult {
  const first = a.title.trim();
  const second = b.title.trim();
  const title = `${first.slice(0, 27)} + ${second.slice(0, 27)}`;
  const content = `Practical experiment: apply ${second} to a small, specific challenge related to ${first}. Start with one low-cost 30-minute test: define the problem and a measurable outcome, make a simple prototype using what you already have, then ask one person affected by the problem to try it. Keep what works, note what fails, and decide the next step from that feedback.`;
  const titleDiff = first.toLowerCase() === second.toLowerCase() ? 0 : 0.18;
  const chargeDiff = Math.abs(a.charge - b.charge) * 0.12;
  return {
    title,
    content,
    noveltyScore: Math.min(0.9, 0.58 + titleDiff + chargeDiff),
  };
}

export async function synthesizeIdea(
  a: Particle,
  b: Particle
): Promise<SynthesisResult> {
  const apiKey = process.env.NEXT_PUBLIC_AI_API_KEY;
  const baseUrl = process.env.NEXT_PUBLIC_AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.NEXT_PUBLIC_AI_MODEL || "gpt-4o-mini";

  if (apiKey) {
    try {
      const prompt = `You are a practical innovation facilitator. Two ideas have been connected. Produce a useful, grounded concept that a person or small team could act on—not a vague slogan or science-fiction speculation. Prefer low-cost, accessible experiments and state assumptions rather than inventing facts.

Idea A: "${a.title}"\n${a.content || "No extra context supplied."}

Idea B: "${b.title}"\n${b.content || "No extra context supplied."}

Return only valid JSON with this shape:
{
  "title": "clear, specific concept title (max 60 characters)",
  "content": "2-4 sentences: explain who it helps and how, then give a concrete first experiment with a measurable outcome and an immediate next step. Avoid generic advice.",
  "noveltyScore": 0.0
}
The noveltyScore must be a number from 0 to 1; do not claim certainty or promise results.`;

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.65,
          max_tokens: 350,
        }),
      });

      if (!res.ok) throw new Error("AI request failed");
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      return {
        title: typeof parsed.title === "string" ? parsed.title.slice(0, 60) : "Practical idea",
        content: typeof parsed.content === "string" ? parsed.content : practicalMock(a, b).content,
        noveltyScore: Math.min(1, Math.max(0, Number(parsed.noveltyScore) || 0.7)),
      };
    } catch (err) {
      console.warn("AI synthesis failed, using practical fallback:", err);
      return practicalMock(a, b);
    }
  }

  return practicalMock(a, b);
}
