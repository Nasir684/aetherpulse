import { NextResponse } from "next/server";
export async function POST() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY not set in Vercel." }, { status: 500 });
  const res = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-realtime-preview",
      voice: "alloy",
      instructions: "You are Aether, inside AetherPulse. Be helpful, concise, honest. If user asks about a claim, use Black Hole mode: claims, evidence, confidence, counter-view, what we don't know, next step. Speak in user's language: English or Urdu Roman.",
      input_audio_transcription: { model: "whisper-1" },
      turn_detection: { type: "server_vad", threshold: 0.5, silence_duration_ms: 800 },
    }),
  });
  if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
  return NextResponse.json(await res.json());
}
