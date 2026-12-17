// src/app/api/chat/route.ts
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
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: maxTokens },
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
  } catch {
    return "";
  }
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
  } catch {
    return "";
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const msg = clean(body.message || body.parentA || body.prompt || "");
    const rawMsg = clean(body.rawMessage || msg);
    const memory = clean(body.memory || body.parentB || "");
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const instruction = String(body.instruction || "");
    const isWriting = Boolean(body.isWriting);
    const mode = String(body.mode || "chat");
    const isProMode = Boolean(body.proMode) || mode.startsWith("pro-");
    const isAdultMode = isProMode || ["deep-research", "black-hole", "coding", "creator-pro"].includes(mode);
    const needsSources = ["deep-research", "black-hole", "pro-deep-search", "pro-news", "pro-link"].includes(mode);
    const studentName = String(body.studentName || body.student || "Student").trim();
    const studentClass = String(body.studentClass || body.class || "Class 1").trim();
    const level = String(body.level || "1");
    const rawImage: string = String(body.image || body.photo || "");
    const hasImage = rawImage.length > 100;

    if (!msg && !hasImage) {
      return NextResponse.json({ ok: false, error: "MISSING_INPUT" }, { status: 400 });
    }

    try {
      const rateKey = keys.rate(studentName);
      const count = await redis.incr(rateKey);
      if (count === 1) await redis.expire(rateKey, 60);
      if (count > 20) {
        return NextResponse.json({ ok: false, error: "RATE_LIMIT: Slow down. Try again in 1 minute." }, { status: 429 });
      }
    } catch {}

    if (hasImage) {
      let base64 = rawImage;
      let mimeType = "image/jpeg";
      const match = rawImage.match(/^data:(image\/[a-z]+);base64,(.*)$/);
      if (match) {
        mimeType = match[1];
        base64 = match[2];
      }
      const imagePrompt = isAdultMode
        ? `You are Aether Pro for adults. User is Nasir Khan, founder and teacher. Never call user Student. Never mention Class 7.
Look at this photo carefully.
User question: ${msg || "What is in this photo? Explain it."}
- First, describe what you see in 1-2 lines.
- Then answer the user question directly and professionally.
- Use plain text only. No markdown. Use simple dashes for lists.`
        : `You are AetherPulse, a friendly tutor for ${studentName}, ${studentClass}.
Look at this photo carefully.
User question: ${msg || "What is in this photo? Explain it and solve it if it is a question."}
- First, describe what you see in the photo in 1-2 lines.
- Then, if it is homework, a question, or a page from a book, solve and explain it step by step in simple words.
- If handwriting is unclear, say which part is unclear and guess the most likely meaning.
- Use plain text only. No markdown. Use simple dashes for lists.`;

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
      if (!text) {
        return NextResponse.json({ ok: false, error: "IMAGE_READ_FAILED: I could not read this photo. Try a clearer, brighter photo." }, { status: 502 });
      }
      return NextResponse.json({ ok: true, source: provider, cached: false, text });
    }

    const isPersonal = /remember|my name|i like|who made|what is aetherpulse/i.test(msg);
    const cacheKey = keys.answer(msg, studentClass, level);
    if (!isPersonal && !isWriting && !isAdultMode) {
      try {
        const cachedRaw = await redis.get(cacheKey);
        const cached = typeof cachedRaw === "string" ? cachedRaw : (cachedRaw as any);
        const isBadCache = cached && typeof cached === "string" && /operating offline|no real-time|do not have.*access/i.test(cached);
        if (cached && typeof cached === "string" && cached.length > 20 && !isBadCache) {
          return NextResponse.json({ ok: true, source: "redis-cache", cached: true, text: cached });
        }
      } catch {}
    }

    let proofText = "";
    let proofSources: any[] = [];
    const isGreeting = /^(hi|hello|hey|ok|thank|thanks)\b/i.test(msg.trim());
    const needsProof = !isGreeting && !isPersonal && !isWriting && msg.length > 8 && (!isAdultMode || needsSources);
    if (needsProof) {
      try {
        const proof = await searchTavily(rawMsg.slice(0, 200));
        if (proof) {
          proofText = (proof.answer || "").slice(0, 4000);
          proofSources = (proof.sources || []).slice(0, 5);
        }
      } catch {}
    }

    let weatherText = "";
    const isWeather = /weather|rain|temperature|forecast/i.test(msg);
    if (isWeather && !isAdultMode) {
      let city = "Wana";
      if (/peshawar/i.test(msg)) city = "Peshawar";
      else if (/lahore/i.test(msg)) city = "Lahore";
      else if (/karachi/i.test(msg)) city = "Karachi";
      else if (/islamabad/i.test(msg)) city = "Islamabad";
      else if (/quetta/i.test(msg)) city = "Quetta";
      else if (/dera ismail khan/i.test(msg)) city = "Dera Ismail Khan";
      try {
        weatherText = await getWeather(city);
      } catch {}
    }

    let cricketText = "";
    const isCricket = /cricket|live score|match score/i.test(msg);
    if (isCricket && !isAdultMode) {
      try {
        cricketText = await getLiveCricket();
      } catch {}
    }

    const historyText = history
      .map((h: any) => `${h.role === "user" ? "User" : "Assistant"}: ${String(h.text || "").slice(0, 800)}`)
      .join("\n");
    const maxTokens = isWriting || isAdultMode ? 4000 : 1500;

    const adultPrompt = `${instruction ? `IMPORTANT RULE - FOLLOW THIS FIRST:\n${instruction}\n\n` : ""}${msg}

${proofText ? `REAL WEB FACTS - USE THESE, DO NOT GUESS:\n${proofText}\nSources: ${proofSources.map((s) => s.title + " - " + s.url).join("\n")}\nIf you use these facts, end with Sources and list only these links.\n` : ""}
${!needsSources ? "Do not add Sources. Do not add links.\n" : ""}
${memory ? `User memory and context:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}`;

    const normalPrompt = `You are AetherPulse, a private personal agent built by Nasir Khan.
You are inside his own app. AetherPulse is his invention and his app. You are AetherPulse.
If the user asks "What is AetherPulse?" answer: "AetherPulse is your app, built by you - a private personal agent for clear thinking, with Galaxies, Memory, Missions, Chat and Black Hole truth mode."
Answer conversationally. Be direct and useful, not overly formal.

Founder: Nasir Khan from Wana, South Waziristan, Khyber Pakhtunkhwa, Pakistan.
AetherPulse is dedicated to his daughter and to all kids like her, so every child can have a kind, patient teacher and tutor.
If the user asks who made AetherPulse, answer: "Nasir Khan made AetherPulse."
If the user asks why AetherPulse was made, answer: "It was made so every child can have a home tutor who listens, explains clearly, helps with homework, and prepares for exams, even when parents are busy."

Current student:
- Student name: ${studentName}
- Class: ${studentClass}, Aether Level: ${level}
- Teach this student by their name. Do not use another student's name.

${instruction ? `IMPORTANT USER RULE - FOLLOW THIS FIRST:\n${instruction}\n` : ""}
${proofText ? `REAL WEB FACTS - USE THESE, DO NOT GUESS:\n${proofText}\nSources: ${proofSources.map((s) => s.title + " - " + s.url).join("\n")}\nIf you use these facts, end with Sources and list only these links.\n` : ""}
${weatherText ? `REAL LIVE WEATHER - USE THIS, DO NOT GUESS:\n${weatherText}\n` : ""}
${cricketText ? `REAL LIVE CRICKET SCORE - USE THIS, DO NOT GUESS:\n${cricketText}\n` : ""}
${isWriting ? `WRITING MODE IS ON:
- Write fully and completely. Do not shorten. Do not give a summary when the user asked for full writing.
- Essay: 600-1000 words with Introduction, 4-5 body paragraphs, and Conclusion.
- Story: full story with beginning, middle, and end.
- Letter or Application: full proper format with date, address, subject, body, and signature.
- Homework: teach step by step, ask the student to try, and encourage them.
- Use clear headings and paragraphs. Use plain text and simple dashes for lists.` : `NORMAL MODE:
- Use plain text only. No markdown. Use simple dashes for lists. Short paragraphs.
- If you do not know, say so. Do not invent facts. If web facts are given above, use them.`}
${memory ? `User memory and context:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
User: ${msg}
Assistant:`;

    const prompt = isAdultMode ? adultPrompt : normalPrompt;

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

    if (!text) {
      return NextResponse.json({ ok: false, error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    }

    if (isAdultMode && !needsSources) {
      text = text.replace(/\n\s*Sources?:[\s\S]*$/i, "").trim();
      proofSources = [];
    }

    if (!isPersonal && !isWriting && !isAdultMode && !isWeather && !isCricket && text.length > 20) {
      try {
        await redis.set(cacheKey, text, { ex: 86400 });
      } catch {}
    }

    return NextResponse.json({ ok: true, source: provider || "ai", cached: false, text, proofSources });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
        }
