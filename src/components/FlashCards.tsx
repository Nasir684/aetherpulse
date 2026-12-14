// src/components/Flashcards.tsx
"use client";
import { useState } from "react";

export default function Flashcards({ studentClass, topic: initialTopic }: { studentClass: string; topic: string }) {
  const [topic, setTopic] = useState(initialTopic || "");
  const [cards, setCards] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  async function make() {
    if (!topic.trim()) return;
    setLoading(true); setCards([]); setIdx(0); setFlipped(false);
    const res = await fetch("/api/flashcards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, studentClass, count: 10 }) });
    const d = await res.json(); setLoading(false);
    if (d.ok) setCards(d.cards); else alert(d.error);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🃏 Flashcards - Exam Yaad Karo</p>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic... e.g. Fractions" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={make} disabled={loading} className="bg-pink-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "..." : "Banao"}</button>
      </div>
      {cards.length > 0 && (
        <div className="mt-3">
          <div onClick={() => setFlipped(!flipped)} className="bg-white text-black rounded-xl p-4 min-h-[110px] flex items-center justify-center text-center cursor-pointer">
            <p className="text-sm font-medium leading-relaxed">{flipped ? cards[idx].a : cards[idx].q}</p>
          </div>
          <p className="text-[11px] text-center mt-1 text-white/50">{flipped ? "Jawab - Tap to flip back" : "Sawal - Tap to see jawab"} • Hint: {cards[idx].hint}</p>
          <div className="flex gap-2 mt-2">
            <button onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false); }} className="flex-1 bg-white/10 py-2 rounded-lg text-xs">← Pehle</button>
            <span className="px-3 py-2 text-xs">{idx + 1}/{cards.length}</span>
            <button onClick={() => { setIdx(Math.min(cards.length - 1, idx + 1)); setFlipped(false); }} className="flex-1 bg-violet-600 py-2 rounded-lg text-xs">Agla →</button>
          </div>
        </div>
      )}
    </div>
  );
}
