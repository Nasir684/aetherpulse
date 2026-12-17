// src/app/api/chat/route.ts - Gemini 1 + Gemini 2 + Groq + OpenRouter + Tavily + Weather + Cricket + Redis Cache + Rate Limit + Image Vision
import { NextRequest, NextResponse } from "next/server";
import { redis, keys } from "@/lib/redis";
import { searchTavily } from "@/lib/tavily";
import { getWeather } from "@/lib/weather";
import { getLiveCricket } from "@/lib/cricket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function clean(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 12000);
}

async function callGemini(apiKey: string, prompt: string, maxTokens: number) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, maxOutputTokens: maxTokens } }),
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
  } catch { return ""; }
}

async function callGeminiVision(apiKey: string, prompt: string, imageBase64: string, mimeType: string, maxTokens: number) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: maxTokens },
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
  } catch { return ""; }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const msg = clean(body.message || body.parentA || body.prompt || "");
    const memory = clean(body.memory || body.parentB || "");
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const instruction = String(body.instruction || "");
    const isWriting = Boolean(body.isWriting);
    const studentName = String(body.studentName || body.student || "Student").trim();
    const studentClass = String(body.studentClass || body.class || "Class 1").trim();
    const level = String(body.level || "1");
    const rawImage: string = String(body.image || body.photo || "");
    const hasImage = rawImage.length > 100;

    if (!msg && !hasImage) return NextResponse.json({ ok: false, error: "MISSING_INPUT" }, { status: 400 });

    // --- 1. Redis Rate Limit - 20 / min per student ---
    try {
      const rateKey = keys.rate(studentName);
      const count = await redis.incr(rateKey);
      if (count === 1) await redis.expire(rateKey, 60);
      if (count > 20) {
        return NextResponse.json({ ok: false, error: "RATE_LIMIT: Slow down. Try again in 1 minute." }, { status: 429 });
      }
    } catch {}

    // --- 1.5 Image Mode - Skip cache, skip Tavily, go straight to Vision ---
    if (hasImage) {
      let base64 = rawImage;
      let mimeType = "image/jpeg";
      const match = rawImage.match(/^data:(image\/[a-z]+);base64,(.*)$/);
      if (match) { mimeType = match[1]; base64 = match[2]; }

      const imagePrompt = `You are AetherPulse, a friendly tutor for ${studentName}, ${studentClass}.
Look at this photo carefully.
User question: ${msg || "What is in this photo? Explain it and solve it if it is a question."}
- First, describe what you see in the photo in 1-2 lines.
- Then, if it is homework, a question, or a page from a book, solve / explain it step by step in simple words.
- If handwriting is unclear, say which part is unclear and guess the most likely meaning.
- Use PLAIN TEXT ONLY. No markdown, no **, no *, no #, no _. Use simple dashes - for lists.`;

      let text = "";
      let provider = "";
      const key1 = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "").trim();
      if (key1) {
        text = await callGeminiVision(key1, imagePrompt, base64, mimeType, 2000);
        if (text) provider = "gemini-1-vision";
      }
      const key2 = (process.env.GEMINI_API_KEY_2 || "").trim();
      if (!text && key2) {
        text = await callGeminiVision(key2, imagePrompt, base64, mimeType, 2000);
        if (text) provider = "gemini-2-vision";
      }
      if (!text) return NextResponse.json({ ok: false, error: "IMAGE_READ_FAILED: I could not read this photo. Try a clearer, brighter photo." }, { status: 502 });
      return NextResponse.json({ ok: true, source: provider, cached: false, text });
    }

    // --- 2. Redis Cache Check - Skip for personal / writing / ignore old offline answers ---
    const isPersonal = /remember|my name|mera naam|i like|mujhe pasand|who is nishaal|who made|aetherpulse kya hai/i.test(msg);
    const cacheKey = keys.answer(msg, studentClass, level);
    if (!isPersonal && !isWriting) {
      try {
        const cachedRaw = await redis.get(cacheKey);
        const cached = typeof cachedRaw === "string" ? cachedRaw : (cachedRaw as any);
        const isBadCache = cached && typeof cached === "string" && /operating offline|no real-time|don't have.*access|I do not have.*access/i.test(cached);
        if (cached && typeof cached === "string" && cached.length > 20 && !isBadCache) {
          return NextResponse.json({ ok: true, source: "redis-cache", cached: true, text: cached });
        }
      } catch {}
    }

    // --- 2.5 Tavily Proof - Runs for ALL questions except Hi/Hello ---
    let proofText = "";
    let proofSources: any[] = [];
    const isGreeting = /^(hi|hello|hey|salam|assalam|aoa|hii+|ok|thank|shukria)\b/i.test(msg.trim());
    const needsProof = !isGreeting && !isPersonal && !isWriting && msg.length > 8;
    if (needsProof) {
      try {
        const proof = await searchTavily(msg);
        if (proof) {
          proofText = proof.answer || "";
          proofSources = proof.sources || [];
        }
      } catch {}
    }

    // --- 2.6 Weather - Only if user asks mausam / weather ---
    let weatherText = "";
    if (/mausam|weather|baarish|rain|garmi|sardi|temperature/i.test(msg)) {
      let city = "Wana";
      if (/peshawar/i.test(msg)) city = "Peshawar";
      else if (/lahore/i.test(msg)) city = "Lahore";
      else if (/karachi/i.test(msg)) city = "Karachi";
      else if (/islamabad/i.test(msg)) city = "Islamabad";
      else if (/quetta/i.test(msg)) city = "Quetta";
      else if (/di khan|dera|dikhan|d\.i\.khan/i.test(msg)) city = "Dera Ismail Khan";
      try { weatherText = await getWeather(city); } catch {}
    }

    // --- 2.7 Cricket - Only if user asks cricket / score / match ---
    let cricketText = "";
    if (/cricket|score|pak vs|pakistan vs|match|live score/i.test(msg)) {
      try { cricketText = await getLiveCricket(); } catch {}
    }

    // --- 3. Build Prompt - Same as before, + Tavily facts + Weather + Cricket ---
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

CURRENT STUDENT (Do NOT confuse with founder family):
- Student Name: ${studentName}
- Class: ${studentClass}, Aether Level: ${level}
- Teach THIS student by their name. Do NOT call every student Nishaal. Nishaal is founder's daughter, inspiration only.

${instruction ? `IMPORTANT USER RULE - FOLLOW THIS FIRST:\n${instruction}\n` : ""}

${proofText ? `REAL WEB FACTS - USE THESE, DO NOT GUESS:\n${proofText}\nSources: ${proofSources.map(s => s.title + " - " + s.url).join("\n")}\nIf you use these facts, end with: Sources: [link]\n` : ""}

${weatherText ? `REAL LIVE WEATHER - USE THIS, DO NOT GUESS:\n${weatherText}\n` : ""}

${cricketText ? `REAL LIVE CRICKET SCORE - USE THIS, DO NOT GUESS:\n${cricketText}\n` : ""}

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
- If you don't know, say so. Don't invent facts. If Tavily facts are given above, use them.
`}

${memory ? `User's memory / context:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
User: ${msg}
Assistant:`;

    // --- 3.5 Try Keys In Order: Gemini 1 -> Gemini 2 -> Groq -> OpenRouter ---
    let text = "";
    let provider = "";

    const key1 = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "").trim();
    if (key1) {
      text = await callGemini(key1, prompt, maxTokens);
      if (text) provider = "gemini-1";
    }

    const key2 = (process.env.GEMINI_API_KEY_2 || "").trim();
    if (!text && key2) {
      text = await callGemini(key2, prompt, maxTokens);
      if (text) provider = "gemini-2";
    }

    if (!text && process.env.GROQ_API_KEY) {
      try {
        const g = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
          body: JSON.stringify({ model: "openai/gpt-oss-20b", messages: [{ role: "user", content: prompt }], max_tokens: maxTokens, temperature: 0.8 }),
        });
        if (g.ok) {
          const gd = await g.json();
          text = (gd?.choices?.[0]?.message?.content || "").trim();
          if (text) provider = "groq";
        }
      } catch {}
    }

    if (!text && process.env.OPENROUTER_API_KEY) {
      try {
        const o = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
          body: JSON.stringify({ model: "meta-llama/llama-3.1-8b-instruct:free", messages: [{ role: "user", content: prompt }], max_tokens: maxTokens, temperature: 0.8 }),
        });
        if (o.ok) {
          const od = await o.json();
          text = (od?.choices?.[0]?.message?.content || "").trim();
          if (text) provider = "openrouter";
        }
      } catch {}
    }

    if (!text) return NextResponse.json({ ok: false, error: "EMPTY_AI_RESPONSE" }, { status: 502 });

    // --- 4. Save To Redis Cache - Skip weather and cricket, because they change every hour / ball ---
    const isWeather = /mausam|weather|baarish|rain|garmi|sardi|temperature/i.test(msg);
    const isCricket = /cricket|score|pak vs|pakistan vs|match/i.test(msg);
    if (!isPersonal && !isWriting && !isWeather && !isCricket && text.length > 20) {
      try { await redis.set(cacheKey, text, { ex: 86400 }); } catch {}
    }

    return NextResponse.json({ ok: true, source: provider || "ai", cached: false, text, proofSources });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
