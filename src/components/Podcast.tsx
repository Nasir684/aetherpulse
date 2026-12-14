// src/components/Podcast.tsx
"use client";
import { useState } from "react";

export default function Podcast({ studentClass, topic: initialTopic }: { studentClass: string; topic: string }) {
  const [topic, setTopic] = useState(initialTopic || "");
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);

  async function make() {
    if (!topic.trim()) return;
    setLoading(true); setScript("");
    const res = await fetch("/api/podcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, studentClass }) });
    const d = await res.json(); setLoading(false);
    if (d.ok) setScript(d.script); else alert(d.error);
  }
  function play() {
    if (!script) return;
    setPlaying(true);
    const chunks = script.match(/[^.!?]+[.!?]+/g) || [script];
    let i = 0;
    const speakNext = () => {
      if (i >= Math.min(chunks.length, 8)) { setPlaying(false); return; }
      const audio = new Audio(`/api/speak-free?text=${encodeURIComponent(chunks[i])}&lang=ur`);
      audio.onended = () => { i++; speakNext(); }; audio.onerror = () => { i++; speakNext(); };
      audio.play().catch(() => { i++; speakNext(); });
    };
    speakNext();
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🎙️ Study Podcast - 2 Min Suno</p>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic... e.g. Water Cycle" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={make} disabled={loading} className="bg-orange-500 text-black px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "..." : "Script Banao"}</button>
      </div>
      {script && (
        <div className="mt-3">
          <button onClick={play} disabled={playing} className="bg-green-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{playing ? "🔊 Baj raha hai..." : "▶️ Podcast Suno"}</button>
          <p className="text-xs mt-2 whitespace-pre-wrap leading-relaxed bg-black/20 rounded-lg p-3 max-h-[150px] overflow-y-auto">{script}</p>
        </div>
      )}
    </div>
  );
}
