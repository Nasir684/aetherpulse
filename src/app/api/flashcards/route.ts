// src/components/Flashcards.tsx
"use client";
import { useState } from "react";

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

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    try {
      // Correct API - matches your file: /api/flashcards (no dash)
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student, count: 10 }),
      });
      const data = await res.json();
      let list: Card[] = [];
      if (Array.isArray(data?.cards)) {
        list = data.cards.map((c: any) => ({
          q: c.q || c.front || c.question || "",
          a: c.a || c.back || c.answer || "",
          hint: c.hint || "",
        })).filter((c: Card) => c.q && c.a);
      }
      if (!list.length) {
        list = [
          { q: `${t} kya hai?`, a: `${t} ke baare mein chapter se parho aur apne lafzon mein batao.`, hint: t },
          { q: `${t} ki 1 misaal batao?`, a: "Apni kitab se 1 misaal yaad karo aur bolo.", hint: "Misaal" },
        ];
      }
      setCards(list);
      setIndex(0);
      setFlipped(false);
    } catch {
      setCards([{ q: `${topic} kya hai?`, a: "Chapter kholo aur pehla paragraph parho.", hint: "" }]);
      setIndex(0);
      setFlipped(false);
    }
    setLoading(false);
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

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">🃏 Flashcards</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>

      <div className="flex gap-2 mt-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic likho - e.g. Photosynthesis"
          className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none"
        />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">
          {loading ? "Ban raha..." : "Banao"}
        </button>
      </div>

      {cards.length > 0 && current ? (
        <>
          <div
            onClick={() => setFlipped(!flipped)}
            className="mt-3 bg-black/30 rounded-xl p-4 min-h-[110px] flex items-center justify-center text-center cursor-pointer"
          >
            <div>
              <p className="text-[15px] leading-relaxed">{flipped ? current.a : current.q}</p>
              {!flipped && current.hint && <p className="text-[11px] text-amber-300 mt-2">Hint: {current.hint}</p>}
            </div>
          </div>
          <p className="text-[11px] text-white/50 text-center mt-1">{flipped ? "Answer - Tap to see Question" : "Question - Tap to see Answer"}</p>
          <div className="flex justify-between items-center mt-2">
            <button onClick={() => { setIndex(Math.max(0, index - 1)); setFlipped(false); }} disabled={index === 0} className="bg-white/10 px-3 py-2 rounded-lg text-xs disabled:opacity-40">← Pehla</button>
            <span className="text-xs">{index + 1} / {cards.length}</span>
            <button onClick={() => { setIndex(Math.min(cards.length - 1, index + 1)); setFlipped(false); }} disabled={index >= cards.length - 1} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-40">Agla →</button>
          </div>
        </>
      ) : (
        <p className="text-xs text-white/50 mt-2">Topic likh kar Banao dabao. Cards yahan aayenge.</p>
      )}
    </div>
  );
    }
