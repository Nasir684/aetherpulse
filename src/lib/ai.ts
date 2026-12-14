// src/lib/ai.ts
// Central AI caller - tries Groq first, then Gemini, then fallback

export async function callAI(prompt: string, maxTokens = 1000): Promise<{ text: string; provider: string }> {
  // 1. Try Groq - fast and good for Roman Urdu
  try {
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          max_tokens: maxTokens,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content || "";
        if (text) return { text, provider: "groq" };
      }
    }
  } catch (e) {
    console.log("Groq failed, trying Gemini", e);
  }

  // 2. Try Gemini
  try {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (text) return { text, provider: "gemini" };
      }
    }
  } catch (e) {
    console.log("Gemini failed", e);
  }

  // 3. Fallback if no key or both fail
  return {
    text: "AI abhi available nahi hai. API key check karo ya thodi der baad try karo.",
    provider: "fallback",
  };
}

// Keep old names working if other files use them
export const callGemini = callAI;
export const callGroq = callAI;
export const getAIResponse = callAI;
