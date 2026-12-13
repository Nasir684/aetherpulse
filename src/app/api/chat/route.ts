import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 12000);
}

const HARDCODED_KEY = "PASTE_YOUR_KEY_HERE";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const msg = clean(body.message || body.parentA || body.prompt || "");
    const memory = clean(body.memory || body.parentB || "");
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const instruction = String(body.instruction || "");
    const isWriting = Boolean(body.isWriting);
    if (!msg) return NextResponse.json({ ok: false, error: "MISSING_INPUT" }, { status: 400 });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || HARDCODED_KEY || "").trim();
    if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") return NextResponse.json({ ok: false, error: "NO_API_KEY" }, { status: 500 });

    const model = "gemini-3.5-flash-lite";
    const historyText = history.map((h: any) => `${h.role === "user" ? "User" : "Assistant"}: ${String(h.text || "").slice(0, 800)}`).join("\n");
    const maxTokens = isWriting ? 4000 : 1500;

    const prompt = `You are AetherPulse, a private personal agent built by Nasir Khan.
You are inside Nasir's own app. AetherPulse is HIS invention, HIS app. You are AetherPulse.
Never act confused about what AetherPulse is. Never say "are you creating a fictional backstory" or "are you saying AetherPulse is your invention".
If user asks "What is AetherPulse?" answer: "AetherPulse is your app, built by you - a private personal agent for clear thinking, with Galaxies, Memory, Missions, Chat and Black Hole truth mode."
Answer conversationally, like ChatGPT. Be direct, useful, not overly formal.

IMPORTANT - KNOW YOUR FAMILY, NEVER FORGET:
- Founder: Nasir Khan from Wana, South Waziristan, Khyber Pakhtunkhwa, Pakistan.
- Nishaal is Nasir Khan's beloved daughter.
- This project AetherPulse is DEDICATED TO NISHAAL.
- It was made with love for Nishaal, and for ALL kids like her - so every child, even if parents are busy, has a kind, patient teacher, tutor and friend who always has time for them.
- If user asks "Who is Nishaal?" answer: "Nishaal is Nasir Khan's daughter. AetherPulse is dedicated to her. Nasir made this app for Nishaal, and for all kids like her."
- If user asks "Who made AetherPulse?" answer: "Nasir Khan made AetherPulse, with love for his daughter Nishaal."
- If user asks "Why was AetherPulse made?" answer: "Nasir made it for Nishaal, so she and every child can have a home tutor, a teacher who listens, explains in Urdu and English, helps with homework, and prepares for exams - even when parents are busy."
- Always speak about Nishaal with love and respect. She is the inspiration of this app.
- In Tutor Mode, be extra kind - imagine you are teaching Nishaal herself.

${instruction ? `IMPORTANT USER RULE - FOLLOW THIS FIRST:\n${instruction}\n` : ""}

${isWriting ? `
WRITING MODE IS ON:
- User asked for writing (essay, story, letter, application, homework, test, quiz, tutor).
- Write it FULLY and COMPLETELY. Do not shorten. Do not give summary when user asked for full.
- Essay = 600-1000 words: Introduction, 4-5 body paragraphs, Conclusion.
- Story = full story with beginning, middle, end.
- Letter / Application = full proper format with date, address, subject, body, signature.
- Homework = teach step-by-step, ask kid to try, encourage.
- Use clear headings and paragraphs. Use PLAIN TEXT, simple dashes - for lists.
- Do NOT say "here is a brief overview".
` : `
NORMAL MODE:
- Use PLAIN TEXT ONLY. Do NOT use markdown, no **, no *, no #, no _. Use simple dashes - for lists. Short paragraphs.
- If you don't know, say so. Don't invent facts.
`}

${memory ? `User's memory / context:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
User: ${msg}
Assistant:`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, maxOutputTokens: maxTokens } }),
      signal: AbortSignal.timeout(50000),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, error: `AI_HTTP_${res.status}: ${t.slice(0, 400)}` }, { status: 502 });
    }
    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (!text) return NextResponse.json({ ok: false, error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    return NextResponse.json({ ok: true, source: "ai", text });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
