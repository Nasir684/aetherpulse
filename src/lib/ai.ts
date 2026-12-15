// src/lib/ai.ts
// Central AI caller - tries Groq first, then Gemini 1, then Gemini 2, then fallback

async function tryGroq(prompt: string, maxTokens: number) {
  try {
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) return "";
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
    });
    if (!res.ok) {
      console.log("Groq failed", res.status);
      return "";
    }
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || "";
  } catch {
    return "";
  }
}

async function tryGemini(apiKey: string | undefined, prompt: string, maxTokens: number) {
  try {
    if (!apiKey) return "";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 },
        }),
      }
    );
    if (!res.ok) {
      console.log("Gemini failed", res.status);
      return "";
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } catch {
    return "";
  }
}

export async function callAI(prompt: string, maxTokens = 1000): Promise<{ text: string; provider: string }> {
  // 1. Groq - Fast, 100/day
  const groqText = await tryGroq(prompt, maxTokens);
  if (groqText) return { text: groqText, provider: "groq" };

  // 2. Gemini Key 1 - Old Project - 500/day
  const gem1 = await tryGemini(process.env.GEMINI_API_KEY, prompt, maxTokens);
  if (gem1) return { text: gem1, provider: "gemini-1" };

  // 3. Gemini Key 2 - New Project - 500/day
  const gem2 = await tryGemini(process.env.GEMINI_API_KEY_2, prompt, maxTokens);
  if (gem2) return { text: gem2, provider: "gemini-2" };

  // 4. Fallback
  return {
    text: "AI abhi available nahi hai. API key check karo ya thodi der baad try karo.",
    provider: "fallback",
  };
}

// Keep old names working if other files use them
export const callGemini = callAI;
export const callGroq = callAI;
export const getAIResponse = callAI;
export const askAI = async (messages: any[]) => {
  const prompt = messages.map((m: any) => m.content).join("\n");
  return callAI(prompt);
};
