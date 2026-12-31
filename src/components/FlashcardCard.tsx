"use client";
import { useState } from "react";

export function isFlash(text: string) {
  return text.includes("[FLASH]") && text.includes("[/FLASH]");
}

export function parseFlash(text: string) {
  const title = text.match(/\[FLASH\]([\s\S]*?)\[\/FLASH\]/)?.[1]?.trim() || "Flashcards";
  const body = text.split("[/FLASH]")[1] || "";
  const cards = body.split("\n").map((l) => l.trim()).filter((l) => l.includes("|"))
    .map((l) => { const [front, back] = l.split("|").map((s) => s.trim()); return { front, back }; });
  return { title, cards };
}

export default function FlashcardCard({ text }: { text: string }) {
  const { title, cards } = parseFlash(text);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  if (!cards.length) return <p>{title}</p>;
  const card = cards[i];

  return (
    <div>
      <p className="font-medium">{title}</p>
      <p className="text-white/50 text-xs mt-1">Card {i + 1} / {cards.length}, card par tap karo palatne ke liye</p>
      <button onClick={() => setFlip(!flip)}
        className={(flip ? "bg-emerald-600/40" : "bg-violet-600/40") + " w-full min-h-[160px] rounded-2xl mt-3 p-5 flex items-center justify-center text-center"}>
        <span className="text-lg font-medium">{flip ? card.back : card.front}</span>
      </button>
      <div className="flex gap-2 mt-3">
        <button disabled={i === 0} onClick={() => { setI(i - 1); setFlip(false); }}
          className="bg-white/10 text-xs px-4 py-2 rounded-full disabled:opacity-40">Peeche</button>
        <button disabled={i === cards.length - 1} onClick={() => { setI(i + 1); setFlip(false); }}
          className="ml-auto bg-white text-black text-xs font-medium px-4 py-2 rounded-full disabled:opacity-40">Agla Card</button>
      </div>
    </div>
  );
}
