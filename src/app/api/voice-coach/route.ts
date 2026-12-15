// src/app/api/voice-coach/route.ts - Works with Groq OR Gemini, no crash if one missing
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

    let transcript = "";

    // --- STEP 1A: Try Groq Whisper First - Fast, Free ---
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const whisperForm = new FormData();
        whisperForm.append("file", audio, "voice.webm");
        whisperForm.append("model", "whisper-large-v3-turbo");
        whisperForm.append("language", "ur");
        whisperForm.append("response_format", "json");

        const w = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
          method: "POST",
          headers: { Authorization: `Bearer ${groqKey}` },
          body: whisperForm,
        });
        if (w.ok) {
          const wData = await w.json();
          transcript = (wData.text || "").trim();
        }
      } catch {}
    }

    // --- STEP 1B: If Groq failed / no key, Try Gemini Audio ---
    if (!transcript) {
      const geminiKey = process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_2;
      if (geminiKey) {
        try {
          const buffer = Buffer.from(await audio.arrayBuffer());
          const base64 = buffer.toString("base64");
          const mimeType = audio.type || "audio/webm";
          const g = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: "Transcribe this audio exactly, in Roman Urdu / English as spoken. Only transcript, no extra text." }, { inlineData: { mimeType, data: base64 } }] }],
              }),
            }
          );
          if (g.ok) {
            const gData = await g.json();
            transcript = (gData?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
          }
        } catch {}
      }
    }

    if (!transcript) {
      return NextResponse.json({ ok: false, error: "Kuch sunai nahi diya, dobara bolo. Voice ke liye Groq ya Gemini key chahiye." }, { status: 500 });
    }

    // --- STEP 2: Score it - Uses your callAI chain: Groq -> Gemini 1 -> Gemini 2 ---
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
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { transcript, fluency: 5, pronunciation: 5, content: 5, mistake: "Samajh aa gaya, thoda aur practice karo", correctVersion: transcript, encouragement: "Bohat acha, keep going!", nextPractice: "Dobara bolo" };

    return NextResponse.json({ ok: true, provider, ...result });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message || "Voice Coach failed" }, { status: 500 });
  }
}
