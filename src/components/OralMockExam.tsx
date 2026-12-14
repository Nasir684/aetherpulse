// src/components/OralMockExam.tsx
"use client";
import { useState, useRef } from "react";

export default function OralMockExam({ student, studentClass, topic }: { student: string; studentClass: string; topic: string }) {
  const [active, setActive] = useState(false);
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [grade, setGrade] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const recogRef = useRef<any>(null);

  async function start() {
    setActive(true); setGrade(""); setAnswer("");
    const questions = [`${topic} kya hai? Easy words mein batao`, `${topic} ki 1 example do`, `${topic} kyun important hai?`];
    const picked = questions[Math.floor(Math.random() * questions.length)];
    setQ(picked);
    const audio = new Audio(`/api/speak-free?text=${encodeURIComponent(picked)}&lang=ur`);
    audio.play().catch(() => {});
  }
  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported - Chrome use karo"); return; }
    const rec = new SR(); recogRef.current = rec; rec.lang = "ur-PK"; rec.onresult = (e: any) => { setAnswer(e.results[0][0].transcript); setListening(false); };
    rec.onerror = () => setListening(false); rec.onend = () => setListening(false);
    rec.start(); setListening(true);
  }
  async function check() {
    if (!answer.trim()) { alert("Pehle jawab bolo"); return; }
    setLoading(true);
    const res = await fetch("/api/long-job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student, type: "grade", topic: `${q} - Student answer: ${answer}`, studentClass }) });
    const d = await res.json(); setLoading(false);
    if (d.ok) setGrade(d.result); else setGrade("Grading fail");
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🎤 Oral Mock Exam - Voice Examiner</p>
      <p className="text-[11px] text-white/50 mb-2">Examiner bolega, tum jawab bologe, Aether number dega</p>
      {!active ? <button onClick={start} className="bg-red-600 px-4 py-2 rounded-full text-xs font-medium">🎤 Exam Shuru Karo - Topic: {topic}</button>
      : <>
        <p className="text-sm font-medium mt-2">Q: {q}</p>
        <div className="flex gap-2 mt-2">
          <button onClick={listen} className={`px-4 py-2 rounded-full text-xs font-medium ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "Sun raha..." : "🎤 Jawab Bolo"}</button>
          <button onClick={check} disabled={loading} className="bg-green-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "Check..." : "✅ Check Karo"}</button>
        </div>
        {answer && <p className="text-xs mt-2 bg-black/20 rounded-lg p-2">Tumhara Jawab: {answer}</p>}
        {grade && <div className="mt-2 bg-emerald-600/20 border border-emerald-400/30 rounded-lg p-3"><p className="text-xs whitespace-pre-wrap">{grade}</p></div>}
        <button onClick={() => setActive(false)} className="mt-2 bg-white/10 px-3 py-1.5 rounded-full text-xs">Band Karo</button>
      </>}
    </div>
  );
}
