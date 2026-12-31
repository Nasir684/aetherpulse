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

async function callGeminiOnce(apiKey: string, prompt: string, maxTokens: number, model = "gemini-3.5-flash-lite") {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens },
        }),
        signal: AbortSignal.timeout(20000),
      }
    );
    if (!res.ok) return { text: "", finish: "" };
    const data = await res.json();
    const cand = data?.candidates?.[0];
    const parts = cand?.content?.parts || [];
    const text = parts.map((p: any) => p?.text || "").join("").trim();
    return { text, finish: String(cand?.finishReason || "") };
  } catch {
    return { text: "", finish: "" };
  }
}

async function callGemini(apiKey: string, prompt: string, maxTokens: number, model = "gemini-3.5-flash-lite") {
  let { text, finish } = await callGeminiOnce(apiKey, prompt, maxTokens, model);
  for (let i = 0; i < 2 && text && finish === "MAX_TOKENS"; i++) {
    const cont = await callGeminiOnce(
      apiKey,
      `${prompt}\n\nYou already wrote this much, it was cut in middle:\n${text.slice(-1500)}\n\nContinue exactly from where it stopped. Do not repeat. Finish properly with a complete last sentence.`,
      maxTokens,
      model
    );
    if (!cont.text) break;
    text = text + " " + cont.text;
    finish = cont.finish;
  }
  return text.trim();
}

async function callGeminiVision(apiKey: string, prompt: string, imageBase64: string, mimeType: string, maxTokens: number) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens },
        }),
        signal: AbortSignal.timeout(20000),
      }
    );
    if (!res.ok) return "";
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    return parts.map((p: any) => p?.text || "").join("").trim();
  } catch {
    return "";
  }
}

const CITY_ALIASES: [RegExp, string][] = [
  [/\b(dikhan|d\.?i\.?\s*khan|dera ismail khan)\b/i, "Dera Ismail Khan"],
  [/\bwana\b/i, "Wana"],
  [/\btank\b/i, "Tank"],
  [/\bbannu\b/i, "Bannu"],
  [/\bkohat\b/i, "Kohat"],
  [/\bpeshawar\b/i, "Peshawar"],
  [/\blahore\b/i, "Lahore"],
  [/\bkarachi\b/i, "Karachi"],
  [/\bislamabad\b/i, "Islamabad"],
  [/\bquetta\b/i, "Quetta"],
  [/\bmultan\b/i, "Multan"],
  [/\bfaisalabad\b/i, "Faisalabad"],
  [/\brawalpindi\b/i, "Rawalpindi"],
  [/\bmardan\b/i, "Mardan"],
  [/\bswat|mingora\b/i, "Mingora"],
  [/\babbottabad\b/i, "Abbottabad"],
];

function detectCities(msg: string): string[] {
  const found: string[] = [];
  for (const [re, city] of CITY_ALIASES) {
    if (re.test(msg) && !found.includes(city)) found.push(city);
  }
  if (found.length) return found.slice(0, 3);
  const m = msg.match(/\b(?:in|at|of)\s+([a-zA-Z][a-zA-Z ]{1,30})$/i);
  if (m) return [m[1].trim().replace(/\b\w/g, (c) => c.toUpperCase())];
  return ["Wana"];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const msg = clean(body.message || body.parentA || body.prompt || "");
    const rawMsg = clean(body.rawMessage || msg);
    const memory = clean(body.memory || body.parentB || "");
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const instruction = String(body.instruction || "");
    const stage = String(body.stage || "");
    const isLearning = instruction.includes("LEARNING MODE") || msg.includes("LEARNING MODE");
    const isWriting = Boolean(body.isWriting);
    const mode = String(body.mode || "chat").toLowerCase();
    const isProMode = Boolean(body.proMode) || mode.startsWith("pro-");
    const isAdultMode = isProMode || ["deep-research", "black-hole", "coding", "creator-pro"].includes(mode);
    const needsSources = ["deep-research", "black-hole", "pro-deep-search", "pro-news", "pro-link"].includes(mode);
    const studentName = String(body.studentName || body.student || "Student").trim();
    const studentClass = String(body.studentClass || body.class || "Class 1").trim();
    const level = String(body.level || "1");
    const rawImage: string = String(body.image || body.photo || "");
    const hasImage = rawImage.length > 100;

    const styleRaw = String(body.answerMode || body.style || body.answerStyle || mode || "").toLowerCase();
    let answerMode = "normal";
    if (styleRaw.includes("short")) answerMode = "short";
    else if (styleRaw.includes("exam")) answerMode = "exam";
    else if (styleRaw.includes("detail")) answerMode = "detailed";
    else if (styleRaw.includes("story")) answerMode = "story";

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
        : isLearning
        ? `${msg}
Student: ${studentName}, ${studentClass}.
${memory ? `STUDENT MEMORY:\n${memory}\n` : ""}
${instruction && !msg.includes("LEARNING MODE") ? `Rules:\n${instruction}\n` : ""}
Plain text only. Under 5 lines.`
        : `You are AetherPulse, a friendly tutor for ${studentName}, ${studentClass}.
${memory ? `STUDENT MEMORY:\n${memory}\n` : ""}
Look at this photo carefully.
User question: ${msg || "What is in this photo? Explain it and solve it if it is a question."}
- First, describe what you see in the photo in 1-2 lines.
- Then, if it is a book page or question, explain it simply step by step.
- If it is an object or scene, name it, teach one interesting fact, and ask one curious question. Do not reject non-homework objects.
- If handwriting is unclear, say which part is unclear and guess the most likely meaning.
- Use plain text only. No markdown. Use simple dashes for lists.`;

      let text = "";
      let provider = "";
      const key1 = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "").trim();
      if (key1) {
        text = await callGeminiVision(key1, imagePrompt, base64, mimeType, isLearning ? 300 : 1200);
        if (text) provider = "gemini-1-vision";
      }
      const key2 = (process.env.GEMINI_API_KEY_2 || "").trim();
      if (!text && key2) {
        text = await callGeminiVision(key2, imagePrompt, base64, mimeType, isLearning ? 300 : 1200);
        if (text) provider = "gemini-2-vision";
      }
      if (!text) {
        return NextResponse.json({ ok: false, error: "IMAGE_READ_FAILED: I could not read this photo. Try a clearer, brighter photo." }, { status: 502 });
      }
      return NextResponse.json({ ok: true, source: provider, cached: false, text });
    }

    const isPersonal = /remember|my name|i like|who made|what is aetherpulse/i.test(msg);
    const isWeather = /weather|rain|temperature|forecast|mosam|mausam|garmi|sardi|barish|dhoop|موسم|بارش|گرمی/i.test(msg);
    const isCricket = /cricket|live score|match score|score bata|match ka score|کرکٹ/i.test(msg);
    const isLive = isWeather || isCricket || /\b(today|latest|news|current|price|rate|score|aaj|aj|abhi|khabar|khabren|taza|qimat|daam)\b/i.test(msg);
    const cacheKey = keys.answer(msg + "|" + answerMode + "|" + instruction.slice(0, 80), studentClass, level);
    if (!isPersonal && !isWriting && !isAdultMode && !isLive && !isLearning && answerMode === "normal" && !instruction && !memory) {
      try {
        const cachedRaw = await redis.get(cacheKey);
        const cached = typeof cachedRaw === "string" ? cachedRaw : (cachedRaw as any);
        const isBadCache = cached && typeof cached === "string" && /operating offline|no real-time|do not have.*access/i.test(cached);
        const looksCut = cached && typeof cached === "string" && !/[.!?:"')\]]\s*$/.test(cached.trim());
        if (cached && typeof cached === "string" && cached.length > 20 && !isBadCache && !looksCut) {
          return NextResponse.json({ ok: true, source: "redis-cache", cached: true, text: cached });
        }
      } catch {}
    }

    const isGreeting = /^(hi|hello|hey|ok|thank|thanks)\b/i.test(msg.trim());
    const isMath = /[0-9]\s*[+\-*/x=]/.test(msg) || /\b(solve|calculate|sum|multiply|divide|fraction|equation)\b/i.test(msg);
    const isCurrent = /\b(latest|today|news|current|price|rate|who is|when did|when is|score|weather|election|president|prime minister|aaj|aj|abhi|khabar|khabren|mosam|mausam|qimat)\b/i.test(msg);
    const isGeneration = /^(make|turn|summarize|explain this topic|give me a revision|give me today's)/i.test(msg.trim());
    const needsProof = !isGreeting && !isPersonal && !isWriting && !isMath && !isGeneration && !isWeather && !isCricket && !isLearning && msg.length > 8 && (needsSources || isCurrent);

    let proofText = "";
    let proofSources: any[] = [];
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
    if (isWeather && !isGeneration && !isLearning) {
      try {
        const cities = detectCities(msg);
        const results = await Promise.all(cities.map((c) => getWeather(c).catch(() => "")));
        weatherText = results.filter(Boolean).join("\n");
      } catch {}
    }

    let cricketText = "";
    if (isCricket && !isGeneration && !isLearning) {
      try {
        cricketText = await getLiveCricket();
      } catch {}
    }

    const historyText = history
      .map((h: any) => `${h.role === "user" ? "User" : "Assistant"}: ${String(h.text || "").slice(0, 800)}`)
      .join("\n");

    const tokenMap: Record<string, number> = { short: 400, exam: 1200, detailed: 3500, story: 1500, normal: 2000 };
    const maxTokens = isLearning ? 300 : isWriting || isAdultMode ? 4000 : tokenMap[answerMode] || 2000;

    const stylePrompt = isLearning
      ? `LEARNING MODE OVERRIDES ALL ANSWER STYLES.`
      : answerMode === "short"
        ? `ANSWER STYLE - SHORT (strict):
- Maximum 3 to 4 lines total. Definition + 1 example only.
- No headings, no long explanation, no Sources.`
        : answerMode === "exam"
        ? `ANSWER STYLE - EXAM (strict):
- Board exam format: Definition, Key Points (numbered), Diagram description if needed, Example, Conclusion.
- Write like a topper's answer copy. Medium length, complete. No Sources.`
        : answerMode === "detailed"
        ? `ANSWER STYLE - DETAILED (strict):
- Full explanation with headings: What is it, How it works, Types/Parts, Real life example, Important points.
- Use a cricket or daily life example from Pakistan.
- Long and complete, but finish properly. No Sources.`
        : answerMode === "story"
        ? `ANSWER STYLE - STORY (strict):
- Tell a short story with a named character, a problem, and discovery of the concept.
- No textbook definition paragraph after story.
- End with exactly one line: So remember: (one line summary)
- No Sources.`
        : `ANSWER STYLE - NORMAL:
- Clear, friendly, medium length. Short paragraphs.`;

    const adultPrompt = `${instruction ? `IMPORTANT RULE - FOLLOW THIS FIRST:\n${instruction}\n\n` : ""}${msg}

${proofText ? `REAL WEB FACTS - USE THESE, DO NOT GUESS:\n${proofText}\nSources: ${proofSources.map((s) => s.title + " - " + s.url).join("\n")}\nIf you use these facts, end with Sources and list only these links.\n` : ""}
${weatherText ? `REAL LIVE WEATHER - USE THIS, DO NOT GUESS:\n${weatherText}\n` : ""}
${cricketText ? `REAL LIVE CRICKET SCORE - USE THIS, DO NOT GUESS:\n${cricketText}\n` : ""}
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
${stylePrompt}
${proofText ? `REAL WEB FACTS - USE THESE, DO NOT GUESS:\n${proofText}\n` : ""}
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
- Do not add Sources or links.
- If you do not know, say so. Do not invent facts. If web facts are given above, use them.`}
${memory ? `STUDENT MEMORY - use this, do not invent beyond it:\n${memory}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
User: ${msg}
Assistant:`;

    const learningPrompt = `You are Aether, a Socratic tutor for ${studentName}, ${studentClass}.
${memory ? `STUDENT MEMORY - use this, do not invent beyond it:\n${memory}\n` : `STUDENT MEMORY: none in memory field. Check instruction below for memory, do not invent past lessons.\n`}
${instruction ? `FOLLOW THESE RULES FIRST:\n${instruction}\n` : ""}
${historyText ? `Recent conversation:\n${historyText}\n` : ""}
Student says: ${msg}
${stage ? `
FINAL RULE, THIS OVERRIDES EVERYTHING ABOVE, INCLUDING OLD CHAT:
${stage}
If FINAL RULE says guiding reply, your reply must NOT define or explain the concept at all. Praise in one short line if needed, ask exactly one guiding question about daily life, then stop. Old replies in history may have given definitions. That was wrong. Do not copy them.` : ""}

Plain text only. Short reply, under 7 lines.`;

    const prompt = isLearning ? learningPrompt : isAdultMode ? adultPrompt : normalPrompt;

    let text = "";
    let provider = "";

    const key1 = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "").trim();
    const key2 = (process.env.GEMINI_API_KEY_2 || "").trim();
    const geminiChain: [string, string, string][] = [
      [key1, "gemini-3.5-flash-lite", "gemini-3.5-key1"],
      [key2, "gemini-3.5-flash-lite", "gemini-3.5-key2"],
      [key1, "gemini-3.1-flash-lite", "gemini-3.1-key1"],
      [key2, "gemini-3.1-flash-lite", "gemini-3.1-key2"],
    ];
    for (const [k, model, name] of geminiChain) {
      if (text || !k) continue;
      text = await callGemini(k, prompt, maxTokens, model);
      if (text) provider = name;
    }

    if (!text && process.env.GROQ_API_KEY) {
      try {
        const g = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [{ role: "user", content: prompt }],
            max_tokens: maxTokens + 2000,
            reasoning_effort: "low",
            temperature: 0.4,
          }),
          signal: AbortSignal.timeout(20000),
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
          body: JSON.stringify({ model: "meta-llama/llama-3.1-8b-instruct:free", messages: [{ role: "user", content: prompt }], max_tokens: maxTokens, temperature: 0.4 }),
          signal: AbortSignal.timeout(20000),
        });
        if (o.ok) {
          const od = await o.json();
          text = (od?.choices?.[0]?.message?.content || "").trim();
          if (text) provider = "openrouter";
        }
      } catch {}
    }

    if (!text && process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID) {
      try {
        const c = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
            body: JSON.stringify({
              model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
              messages: [{ role: "user", content: prompt }],
              max_tokens: maxTokens,
              temperature: 0.4,
            }),
            signal: AbortSignal.timeout(20000),
          }
        );
        if (c.ok) {
          const cd = await c.json();
          text = (cd?.choices?.[0]?.message?.content || "").trim();
          if (text) provider = "cloudflare";
        }
      } catch {}
    }

    if (!text && process.env.COHERE_API_KEY) {
      try {
        const co = await fetch("https://api.cohere.com/v2/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.COHERE_API_KEY}` },
          body: JSON.stringify({
            model: "command-a-03-2025",
            messages: [{ role: "user", content: prompt }],
            max_tokens: maxTokens,
            temperature: 0.4,
          }),
          signal: AbortSignal.timeout(20000),
        });
        if (co.ok) {
          const cod = await co.json();
          const parts = cod?.message?.content || [];
          text = parts.map((p: any) => p?.text || "").join("").trim();
          if (text) provider = "cohere";
        }
      } catch {}
    }

    if (!text) {
      return NextResponse.json({ ok: false, error: "EMPTY_AI_RESPONSE" }, { status: 502 });
    }

    if (!needsSources) {
      text = text.replace(/\n\s*Sources?:[\s\S]*$/i, "").trim();
      proofSources = [];
    }

    const looksCut = !/[.!?:"')\]]\s*$/.test(text.trim());
    if (!isPersonal && !isWriting && !isAdultMode && !isLive && !isLearning && answerMode === "normal" && !instruction && !memory && text.length > 20 && !looksCut) {
      try {
        await redis.set(cacheKey, text, { ex: 86400 });
      } catch {}
    }

    return NextResponse.json({ ok: true, source: provider || "ai", cached: false, text, proofSources });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `SERVER_ERROR: ${e?.message || "Unknown"}` }, { status: 500 });
  }
}
