// src/app/api/chapters/ask/route.ts
import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { callAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { question, studentClass, student } = await req.json();
    if (!question) return NextResponse.json({ ok: false, error: "question needed" }, { status: 400 });
    const cls = studentClass || "Class 7";
    const key = `aether:chapters:${cls.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
    const names = await redis.smembers(key);
    if (!names.length) return NextResponse.json({ ok: false, error: "Koi chapter upload nahi hua. Pehle Chapter PDF upload karo." });

    // Collect all chapter texts, find relevant chunk by keyword match
    let allText = "";
    for (const n of names) {
      const t = await redis.get(`${key}:${n}`);
      if (typeof t === "string") allText += `\n--- CHAPTER: ${n} ---\n${t.slice(0, 8000)}`;
    }

    // Simple keyword search: pick sentences containing question words
    const qWords = question.toLowerCase().split(/\s+/).filter((w: string) => w.length > 3);
    const sentences = allText.split(/(?<=[.!?])\s+/);
    const relevant = sentences.filter(s => qWords.some((w: string) => s.toLowerCase().includes(w))).slice(0, 25).join(" ");
    const context = relevant || allText.slice(0, 6000);

    const prompt = `You are Aether, Pakistani teacher for ${cls}, student ${student}.
Answer ONLY from this Chapter Text. Do NOT use outside knowledge.
Chapter Text:
${context}

Question: "${question}"

Rules:
- If answer is in text, explain in Roman Urdu + simple English, short, and end with: "Source: [Chapter Name]"
- If answer is NOT in text, say exactly: "Ye sawal is chapter mein nahi hai. Teacher se pooch lo ya Chapter upload karo."
- Max 150 words.`;

    const { text, provider } = await callAI(prompt, 1000);
    return NextResponse.json({ ok: true, text, provider, chaptersUsed: names });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
