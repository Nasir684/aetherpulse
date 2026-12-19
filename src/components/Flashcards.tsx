// src/components/Flashcards.tsx
"use client";
import { useState } from "react";
import { logActivity } from "@/lib/activity";

type Card = { q: string; a: string; hint?: string };

export default function Flashcards(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const topicProp = props?.topic || "";
  const [topic, setTopic] = useState(topicProp);
  const [cards, setCards] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [known, setKnown] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    setError("");
    setCards([]);
    setKnown({});
    setFinished(false);
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student, count: 10 }),
      });
      const data = await res.json().catch(() => null);
      let list: Card[] = [];
      if (Array.isArray(data?.cards)) {
        list = data.cards.map((c: any) => ({
          q: c.q || c.front || c.question || "",
          a: c.a || c.back || c.answer || "",
          hint: c.hint || "",
        })).filter((c: Card) => c.q && c.a);
      }
      if (!res.ok || !list.length) {
        setError(data?.error || "Cards nahi ban sake. Dobara try karo.");
        return;
      }
      setCards(list);
      setIndex(0);
      setFlipped(false);
    } catch {
      setError("Cards nahi ban sake. Internet check kar ke dobara try karo.");
    } finally {
      setLoading(false);
    }
  };

  const mark = (isKnown: boolean) => {
    const nextKnown = { ...known, [index]: isKnown };
    setKnown(nextKnown);
    setFlipped(false);
    if (index < cards.length - 1) {
      setIndex(index + 1);
    } else {
      const score = Object.values(nextKnown).filter(Boolean).length;
      setFinished(true);
      logActivity({
        type: "Flashcards",
        topic: topic.trim() || "Photosynthesis",
        score,
        total: cards.length,
        detail: `Yaad hai ${score} of ${cards.length} cards`,
      });
    }
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">🃏 Flashcards - Yaad Karo</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Topic se 10 cards banenge. Flip kar ke yaad karo.</p>
      </div>
    );
  }

  const current = cards[index];
  const knownCount = Object.values(known).filter(Boolean).length;

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">🃏 Flashcards</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic likho - e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Ban raha..." : "Banao"}</button>
      </div>

      {error && (
        <div className="mt-3 bg-red-600/20 border border-red-500/30 rounded-xl p-3 text-center">
          <p className="text-xs text-red-200">{error}</p>
        </div>
      )}

      {finished ? (
        <div className="mt-3 bg-violet-600/20 border border-violet-500/30 rounded-xl p-4 text-center">
          <p className="text-sm font-medium">Complete</p>
          <p className="text-xs text-white/70 mt-1">Yaad hai: {knownCount} / {cards.length} cards</p>
          <button onClick={generate} className="mt-3 bg-violet-600 px-4 py-2 rounded-full text-xs">Dobara Practice</button>
        </div>
      ) : cards.length > 0 && current ? (
        <>
          <div onClick={() => setFlipped(!flipped)} className="mt-3 bg-black/30 rounded-xl p-4 min-h-[110px] flex items-center justify-center text-center cursor-pointer">
            <div>
              <p className="text-[15px] leading-relaxed">{flipped ? current.a : current.q}</p>
              {!flipped && current.hint && <p className="text-[11px] text-amber-300 mt-2">Hint: {current.hint}</p>}
            </div>
          </div>
          <p className="text-[11px] text-white/50 text-center mt-1">{flipped ? "Answer - Tap to see Question" : "Question - Tap to see Answer"}</p>

          {flipped ? (
            <div className="flex gap-2 mt-3">
              <button onClick={() => mark(false)} className="flex-1 bg-red-600/80 py-2.5 rounded-xl text-sm font-medium">Abhi nahi</button>
              <button onClick={() => mark(true)} className="flex-1 bg-emerald-600 py-2.5 rounded-xl text-sm font-medium">Yaad hai</button>
            </div>
          ) : (
            <div className="flex justify-between items-center mt-2">
              <button onClick={() => { setIndex(Math.max(0, index - 1)); setFlipped(false); }} disabled={index === 0} className="bg-white/10 px-3 py-2 rounded-lg text-xs disabled:opacity-40">← Pehla</button>
              <span className="text-xs">{index + 1} / {cards.length}</span>
              <button onClick={() => { setIndex(Math.min(cards.length - 1, index + 1)); setFlipped(false); }} disabled={index >= cards.length - 1} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-40">Agla →</button>
            </div>
          )}
          {flipped && <p className="text-[11px] text-white/50 text-center mt-2">{index + 1} / {cards.length}</p>}
        </>
      ) : !error ? (
        <p className="text-xs text-white/50 mt-2">Topic likh kar Banao dabao. Cards yahan aayenge.</p>
      ) : null}
    </div>
  );
}
