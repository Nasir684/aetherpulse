// src/app/api/experiment/route.ts - Frames -> Gemini Vision -> Explanation
import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { frames, studentClass, student } = await req.json();
    if (!frames || frames.length === 0) return NextResponse.json({ ok: false, error: "No frames" }, { status: 400 });

    const key = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ ok: false, error: "GEMINI key missing" }, { status: 500 });

    const model = "gemini-3.5-flash-lite"; // Your working model

    // Gemini Vision: send 3 frames as images
    const parts: any[] = [
      { text: `You are Aether, Pakistani science teacher for ${studentClass || "Class 7"}, student ${student || "Student"}. These are 3 frames from a science experiment video (start, middle, end). Explain in Roman Urdu + simple English, short:
      1. Experiment kya hai? (1 line)
      2. Kya hua? Step by step (3 steps)
      3. Kyun hua? Science reason, very simple
      4. 1 Question for student to think
      5. Safety tip if needed (1 line)
      Max 150 words. Warm, Shabash tone. If video is unclear, say what you see and guess best experiment.` },
    ];
    for (const f of frames.slice(0, 3)) {
      // f is dataURL: data:image/jpeg;base64,...
      const base64 = f.split(",")[1] || f;
      parts.push({ inline_data: { mime_type: "image/jpeg", data: base64 } });
    }

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.7, maxOutputTokens: 1000 } }),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      // Fallback to Groq text if Gemini Vision fails
      return NextResponse.json({ ok: false, error: `Gemini Vision ${res.status}: ${t.slice(0, 200)}` }, { status: 500 });
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Video samajh nahi aaya, dobara clear video bhejo";
    return NextResponse.json({ ok: true, text, provider: "gemini-vision" });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
