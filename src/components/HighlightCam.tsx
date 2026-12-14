// src/components/HighlightCam.tsx
"use client";
import { useRef, useState } from "react";

export default function HighlightCam({ studentClass }: { studentClass: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [box, setBox] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      setOn(true);
    } catch { alert("Camera permission do"); }
  }
  function stop() { const s = videoRef.current?.srcObject as MediaStream; s?.getTracks().forEach(t => t.stop()); setOn(false); setBox(null); }
  async function find() {
    const v = videoRef.current; if (!v) return;
    const c = document.createElement("canvas"); c.width = 480; c.height = 360;
    c.getContext("2d")!.drawImage(v, 0, 0, 480, 360);
    const frame = c.toDataURL("image/jpeg", 0.7);
    setLoading(true);
    const res = await fetch("/api/live-camera", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ frame, question: "Is mein sab se important cheez kahan hai? Box banao", studentClass, mode: "highlight" }) });
    const d = await res.json(); setLoading(false);
    setAnswer(d.ok ? d.text : "Fail"); if (d.box) setBox(d.box);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🎯 Highlighting - Ye Wala Dabao</p>
      <p className="text-[11px] text-white/50 mb-2">Camera on karo, Aether important cheez par box banayega</p>
      {!on ? <button onClick={start} className="bg-amber-500 text-black px-4 py-2 rounded-full text-xs font-medium">📷 Camera On</button>
      : <button onClick={stop} className="bg-red-600 px-4 py-2 rounded-full text-xs font-medium">Band</button>}
      {on && (
        <div className="relative mt-2">
          <video ref={videoRef} playsInline muted autoPlay className="w-full rounded-lg bg-black max-h-[220px]" />
          {box && <div className="absolute border-4 border-red-500 rounded-lg" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}><span className="bg-red-500 text-white text-[10px] px-1 rounded absolute -top-5 left-0">{box.label || "Yahan"}</span></div>}
        </div>
      )}
      {on && <button onClick={find} disabled={loading} className="mt-2 bg-amber-500 text-black px-4 py-2 rounded-full text-xs font-medium">{loading ? "Dhoond raha..." : "🎯 Important Dhoondo"}</button>}
      {answer && <p className="text-xs mt-2 whitespace-pre-wrap">{answer}</p>}
    </div>
  );
}
