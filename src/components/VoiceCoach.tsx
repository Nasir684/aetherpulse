// src/components/VoiceCoach.tsx - Paste anywhere, works alone
"use client";
import { useRef, useState } from "react";

export default function VoiceCoach({ student, studentClass, topic }: { student: string; studentClass: string; topic?: string }) {
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function start() {
    setError(""); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { mimeType: "audio/webm" });
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => sendAudio();
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
    } catch {
      setError("Mic permission do - Browser mein Allow dabao");
    }
  }

  function stop() {
    recorderRef.current?.stop();
    recorderRef.current?.stream.getTracks().forEach(t => t.stop());
    setRecording(false);
    setLoading(true);
  }

  async function sendAudio() {
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    const form = new FormData();
    form.append("audio", blob, "voice.webm");
    form.append("student", student);
    form.append("class", studentClass);
    form.append("topic", topic || "General speaking");

    const res = await fetch("/api/voice-coach", { method: "POST", body: form });
    const data = await res.json();
    setLoading(false);
    if (!data.ok) { setError(data.error || "Fail ho gaya"); return; }
    setResult(data);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🎤 Voice Coach</p>
      <p className="text-[11px] text-white/50 mb-2">Topic: {topic || "General speaking"} • Bolo, main check karunga pronunciation + fluency</p>

      {!recording && !loading && (
        <button onClick={start} className="bg-red-500 text-white px-4 py-2 rounded-full text-xs font-medium">🎤 Bolna Shuru Karo</button>
      )}
      {recording && (
        <button onClick={stop} className="bg-white text-black px-4 py-2 rounded-full text-xs font-medium animate-pulse">⏹️ Roko - Check Karo</button>
      )}
      {loading && <p className="text-xs text-amber-300 mt-2">⏳ Sun raha hoon... Groq + Gemini check kar rahe hain...</p>}
      {error && <p className="text-xs text-red-300 mt-2">❌ {error}</p>}

      {result && (
        <div className="mt-3 bg-[#0f1a12] border border-emerald-500/30 rounded-xl p-3 space-y-2">
          <p className="text-xs text-white/50">Tumne kaha:</p>
          <p className="text-sm">“{result.transcript}”</p>
          <div className="flex gap-2 text-xs">
            <span className="bg-white/10 px-2 py-1 rounded-full">Fluency: {result.fluency}/10</span>
            <span className="bg-white/10 px-2 py-1 rounded-full">Pronunciation: {result.pronunciation}/10</span>
            <span className="bg-white/10 px-2 py-1 rounded-full">Content: {result.content}/10</span>
          </div>
          <p className="text-xs"><b>❌ Mistake:</b> {result.mistake}</p>
          <p className="text-xs"><b>✅ Sahi tarika:</b> {result.correctVersion}</p>
          <p className="text-xs text-emerald-300">💚 {result.encouragement}</p>
          <p className="text-xs bg-white/5 p-2 rounded-lg">🔁 Next Practice: “{result.nextPractice}”</p>
        </div>
      )}
    </div>
  );
}
