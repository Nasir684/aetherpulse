// src/app/api/live-camera/route.ts - 1 frame -> Gemini Vision -> Answer + Highlight box
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { frame, question, studentClass, mode } = await req.json();
    if (!frame) return NextResponse.json({ ok: false, error: "No frame" }, { status: 400 });
    const key = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ ok: false, error: "GEMINI key missing" }, { status: 500 });

    const base64 = frame.split(",")[1] || frame;
    const isHighlight = mode === "highlight";
    const prompt = isHighlight
      ? `You are Aether teacher for ${studentClass || "Class 7"}. Look at this camera image. Question: "${question || "Is mein important cheez kya hai?"}". Answer in Roman Urdu, short, max 100 words. ALSO return highlight box as JSON at end: {"box": {"x": 20, "y": 30, "w": 40, "h": 25, "label": "Ye wala"}} where x,y,w,h are % 0-100. If no clear object, box null.`
      : `You are Aether teacher for ${studentClass || "Class 7"}, Roman Urdu + simple English. Look at this camera/screen image. Student asks: "${question || "Ye kya hai? Samjhao"}". Answer short, max 120 words, warm Shabash tone. If image unclear, say what you see.`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 800 } }),
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: `Gemini ${res.status}` }, { status: 500 });
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Dekh nahi paya, dobara dikhao";
    let box = null;
    try { const m = text.match(/\{[^}]*"box"[^}]*\}/); if (m) box = JSON.parse(m[0]).box; } catch {}
    return NextResponse.json({ ok: true, text, box });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
