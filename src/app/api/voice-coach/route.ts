// src/app/api/voice-coach/route.ts
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const audio = form.get("audio") as Blob | null;
    const student = (form.get("student") as string) || "Student";
    const topic = (form.get("topic") as string) || "General speaking";
    const studentClass = (form.get("class") as string) || "Class 7";

    if (!audio) return NextResponse.json({ ok: false, error: "No audio" }, { status: 400 });

    // --- STEP 1: Groq Whisper - Audio -> Text (FREE) ---
    let transcript = "";
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({ ok: false, error: "GROQ_API_KEY missing in Vercel. Add it first." }, { status: 500 });
    }

    const whisperForm = new FormData();
    whisperForm.append("file", audio, "voice.webm");
    whisperForm.append("model", "whisper-large-v3-turbo");
    whisperForm.append("language", "ur"); // Urdu + English mix - Whisper auto-detects
    whisperForm.append("response_format", "json");

    const w = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}` },
      body: whisperForm,
    });

    if (!w.ok) {
      const t = await w.text().catch(() => "");
      return NextResponse.json({ ok: false, error: `Whisper failed: ${t.slice(0, 200)}` }, { status: 500 });
    }
    const wData = await w.json();
    transcript = (wData.text || "").trim();
    if (!transcript) return NextResponse.json({ ok: false, error: "Kuch sunai nahi diya, dobara bolo" });

    // --- STEP 2: Gemini/Groq - Score it (via your fallback chain) ---
    const prompt = `You are Aether, kind Pakistani teacher. Student: ${student}, ${studentClass}. Topic: ${topic}.
    Student said (transcript): "${transcript}"
    Give JSON ONLY, no extra text:
    {
      "transcript": "${transcript}",
      "fluency": 1-10,
      "pronunciation": 1-10,
      "content": 1-10,
      "mistake": "1 main mistake in Roman Urdu, simple",
      "correctVersion": "Correct version of what student tried to say, in Roman Urdu + English",
      "encouragement": "1 line warm encouragement in Roman Urdu",
      "nextPractice": "1 short sentence to practice next"
    }`;

    const { text, provider } = await callAI(prompt, 800);
    // Extract JSON even if AI adds extra text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { transcript, fluency: 5, pronunciation: 5, content: 5, mistake: "Samajh aa gaya, thoda aur practice karo", correctVersion: transcript, encouragement: "Bohat acha, keep going!", nextPractice: "Dobara bolo" };

    return NextResponse.json({ ok: true, provider, ...result });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message || "Voice Coach failed" }, { status: 500 });
  }
}
