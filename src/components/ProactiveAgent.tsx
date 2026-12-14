// src/components/ProactiveAgent.tsx
"use client";
import { useState } from "react";

export default function ProactiveAgent({ student, studentClass }: { student: string; studentClass: string }) {
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("ppt");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState("");

  async function startJob() {
    if (!topic.trim()) return;
    setStatus("⏳ Kaam shuru - Tum baat karte raho, main bana raha hoon...");
    setResult("");
    const res = await fetch("/api/long-job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student, type, topic, studentClass }) });
    const d = await res.json();
    if (d.ok) { setStatus("✅ Ho gaya! Neeche dekho"); setResult(d.result); }
    else setStatus("❌ " + d.error);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">⏳ Proactive Agent - Baad Mein Bata Dena</p>
      <p className="text-[11px] text-white/50 mb-2">Kaam do, Aether background mein banayega, tum chat karte raho</p>
      <div className="flex gap-2 mb-2">
        <select value={type} onChange={e => setType(e.target.value)} className="bg-black/30 rounded-full px-3 py-2 text-xs outline-none">
          <option value="ppt">📊 PPT Outline</option><option value="mcq">📝 10 MCQs</option><option value="grade">✅ Answer Check</option>
        </select>
        <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic... e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
      </div>
      <button onClick={startJob} className="bg-violet-600 px-4 py-2 rounded-full text-xs font-medium">🚀 Kaam Shuru Karo</button>
      {status && <p className="text-xs text-amber-300 mt-2">{status}</p>}
      {result && <div className="mt-2 bg-black/20 rounded-lg p-3 max-h-[200px] overflow-y-auto"><p className="text-xs whitespace-pre-wrap leading-relaxed">{result}</p></div>}
    </div>
  );
}
