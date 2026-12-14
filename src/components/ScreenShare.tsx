// src/components/ScreenShare.tsx
"use client";
import { useRef, useState } from "react";

export default function ScreenShare({ studentClass }: { studentClass: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function start() {
    try {
      const stream = await (navigator.mediaDevices as any).getDisplayMedia({ video: true });
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      setOn(true);
    } catch { alert("Screen share cancel ho gaya"); }
  }
  function stop() { const s = videoRef.current?.srcObject as MediaStream; s?.getTracks().forEach(t => t.stop()); setOn(false); }
  async function ask() {
    const v = videoRef.current; if (!v) { alert("Pehle screen share on karo"); return; }
    const c = document.createElement("canvas"); c.width = 640; c.height = 360;
    c.getContext("2d")!.drawImage(v, 0, 0, 640, 360);
    const frame = c.toDataURL("image/jpeg", 0.7);
    setLoading(true); setAnswer("");
    const res = await fetch("/api/live-camera", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ frame, question: question || "Is screen pe kya likha hai? Samjhao", studentClass, mode: "screen" }) });
    const d = await res.json(); setLoading(false);
    setAnswer(d.ok ? d.text : "❌ " + d.error);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🖥️ Screen Share - Help Me</p>
      <p className="text-[11px] text-white/50 mb-2">Apni screen share karo, Aether dekh kar samjhayega</p>
      {!on ? <button onClick={start} className="bg-blue-600 px-4 py-2 rounded-full text-xs font-medium">🖥️ Screen Share On</button>
      : <button onClick={stop} className="bg-red-600 px-4 py-2 rounded-full text-xs font-medium">Band Karo</button>}
      {on && <video ref={videoRef} playsInline muted autoPlay className="w-full rounded-lg mt-2 bg-black max-h-[200px]" />}
      <div className="flex gap-2 mt-2">
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Is screen pe kya hai?" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={ask} disabled={loading} className="bg-blue-500 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "..." : "Samjhao"}</button>
      </div>
      {loading && <p className="text-xs text-amber-300 mt-2">⏳ Screen dekh raha hoon...</p>}
      {answer && <div className="mt-3 bg-[#0f1a12] border border-blue-500/30 rounded-xl p-3"><p className="text-xs whitespace-pre-wrap leading-relaxed">{answer}</p></div>}
    </div>
  );
}
