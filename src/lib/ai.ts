// src/lib/ai.ts
// Central AI caller - order: Gemini-1, Gemini-2, Groq, OpenRouter (last)

async function tryGemini(apiKey: string | undefined, prompt: string, maxTokens: number) {
  try {
    if (!apiKey) return "";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey.trim()}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 },
        }),
        signal: AbortSignal.timeout(50000),
      }
    );
    if (!res.ok) {
      console.log("Gemini failed", res.status);
      return "";
    }
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    return parts.map((p: any) => p?.text || "").join("").trim();
  } catch {
    return "";
  }
}

async function tryGroq(prompt: string, maxTokens: number) {
  try {
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) return "";
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey.trim()}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens + 2000,
        reasoning_effort: "low",
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) {
      console.log("Groq failed", res.status);
      return "";
    }
    const data = await res.json();
    return (data?.choices?.[0]?.message?.content || "").trim();
  } catch {
    return "";
  }
}

async function tryOpenRouter(prompt: string, maxTokens: number) {
  try {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) return "";
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key.trim()}`,
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) {
      console.log("OpenRouter failed", res.status);
      return "";
    }
    const data = await res.json();
    return (data?.choices?.[0]?.message?.content || "").trim();
  } catch {
    return "";
  }
}

export async function callAI(
  prompt: string,
  maxTokens = 2000
): Promise<{ text: string; provider: string }> {
  const tokens = Math.max(maxTokens, 2000);

  // 1. Gemini main key
  const gem1 = await tryGemini(
    process.env.AI_API_KEY || process.env.GEMINI_API_KEY,
    prompt,
    tokens
  );
  if (gem1) return { text: gem1, provider: "gemini-1" };

  // 2. Gemini backup key
  const gem2 = await tryGemini(process.env.GEMINI_API_KEY_2, prompt, tokens);
  if (gem2) return { text: gem2, provider: "gemini-2" };

  // 3. Groq free backup
  const groqText = await tryGroq(prompt, tokens);
  if (groqText) return { text: groqText, provider: "groq" };

  // 4. OpenRouter last backup
  const orText = await tryOpenRouter(prompt, tokens);
  if (orText) return { text: orText, provider: "openrouter" };

  return { text: "", provider: "none" };
}

export const callGemini = callAI;
export const callGroq = callAI;
export const getAIResponse = callAI;
export const askAI = async (messages: any[]) => {
  const prompt = messages.map((m: any) => m.content).join("\n");
  return callAI(prompt);
};
