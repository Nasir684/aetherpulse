// src/components/LiveCamera.tsx - FIXED
"use client";
import { useRef, useState } from "react";

export default function LiveCamera({ student, studentClass }: { student: string; studentClass: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setOn(true);
    } catch { alert("Camera permission do - Chrome mein Allow dabao"); }
  }

  function stop() {
    const v = videoRef.current;
    if (v) {
      const s = v.srcObject as MediaStream | null;
      s?.getTracks().forEach(t => t.stop());
      v.srcObject = null;
    }
    setOn(false);
  }

  function capture(): string | null {
    const v = videoRef.current;
    if (!v || v.readyState < 2 || v.videoWidth === 0) {
      alert("Camera abhi load ho raha hai, 1 sec ruk kar dobara dabao");
      return null;
    }
    const c = document.createElement("canvas");
    c.width = 480; c.height = 360;
    c.getContext("2d")!.drawImage(v, 0, 0, 480, 360);
    return c.toDataURL("image/jpeg", 0.7);
  }

  async function ask() {
    const frame = capture(); if (!frame) return;
    setLoading(true); setAnswer("");
    try {
      const res = await fetch("/api/live-camera", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ frame, question: question || "Ye kya hai? Samjhao", studentClass, mode: "camera" }) });
      const d = await res.json();
      setAnswer(d.ok ? d.text : "❌ " + d.error);
    } catch { setAnswer("❌ Network fail, dobara try karo"); }
    setLoading(false);
  }

  async function saveToMemory() {
    const frame = capture(); if (!frame) return;
    const label = prompt("Is cheez ka naam kya hai? e.g. Meri Glasses");
    if (!label) return;
    await fetch("/api/visual-memory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student, label, desc: answer.slice(0, 100), frame }) });
    alert(`✅ Yaad kar liya: ${label}`);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">📷 Live Camera - Point & Ask</p>
      <p className="text-[11px] text-white/50 mb-2">Camera on karo, kisi cheez par point karo, poocho - Aether dekh kar batayega</p>
      {!on ? <button onClick={start} className="bg-violet-600 px-4 py-2 rounded-full text-xs font-medium">📷 Camera On Karo</button>
      : <button onClick={stop} className="bg-red-600 px-4 py-2 rounded-full text-xs font-medium">Camera Band</button>}

      {/* FIXED: Sirf 1 video tag, hidden wala delete kar diya */}
      {on && <video ref={videoRef} playsInline muted autoPlay className="w-full rounded-lg mt-2 bg-black max-h-[220px]" />}

      <div className="flex gap-2 mt-2">
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Poocho... Ye kya hai?" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={ask} disabled={loading} className="bg-emerald-500 text-black px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "..." : "Dekh Kar Batao"}</button>
      </div>
      {on && <button onClick={saveToMemory} className="mt-2 bg-amber-500 text-black px-3 py-1.5 rounded-full text-[11px]">👁️ Isay Yaad Rakho (Visual Memory)</button>}
      {loading && <p className="text-xs text-amber-300 mt-2">⏳ Dekh raha hoon...</p>}
      {answer && <div className="mt-3 bg-[#0f1a12] border border-emerald-500/30 rounded-xl p-3"><p className="text-xs whitespace-pre-wrap leading-relaxed">{answer}</p></div>}
    </div>
  );
}
