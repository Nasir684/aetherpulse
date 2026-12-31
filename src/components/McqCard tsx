"use client";
import { useState } from "react";

export function isMcq(text: string) {
  return text.includes("[MCQ]") && text.includes("[/MCQ]");
}

export function parseMcq(text: string) {
  const title = text.match(/\[MCQ\]([\s\S]*?)\[\/MCQ\]/)?.[1]?.trim() || "Test";
  const body = text.split("[/MCQ]")[1] || "";
  const qs: { q: string; options: string[]; answer: number }[] = [];
  body.split("\n").map((l) => l.trim()).filter((l) => l.includes("|")).forEach((l) => {
    const parts = l.split("|").map((s) => s.trim());
    if (parts.length >= 6) {
      qs.push({ q: parts[0], options: parts.slice(1, 5), answer: Math.min(3, Math.max(0, parseInt(parts[5]) - 1 || 0)) });
    }
  });
  return { title, qs };
}

export default function McqCard({ text }: { text: string }) {
  const { title, qs } = parseMcq(text);
  const [picked, setPicked] = useState<(number | null)[]>(qs.map(() => null));
  const done = picked.every((p) => p !== null);
  const score = picked.filter((p, i) => p === qs[i].answer).length;

  return (
    <div>
      <p className="font-medium">{title}</p>
      <p className="text-white/50 text-xs mt-1">{qs.length} sawal, sahi jawab par tap karo</p>
      {qs.map((item, qi) => (
        <div key={qi} className="mt-4">
          <p className="text-white/90">{qi + 1}. {item.q}</p>
          <div className="grid grid-cols-1 gap-2 mt-2">
            {item.options.map((op, oi) => {
              const p = picked[qi];
              const cls = p === null
                ? "bg-white/10"
                : oi === item.answer
                ? "bg-emerald-600"
                : oi === p
                ? "bg-red-600"
                : "bg-white/5 text-white/40";
              return (
                <button key={oi} disabled={p !== null}
                  onClick={() => setPicked((prev) => prev.map((v, i) => (i === qi ? oi : v)))}
                  className={cls + " text-left text-sm px-4 py-2.5 rounded-xl"}>
                  {"ABCD"[oi]}. {op}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {done && (
        <div className="mt-5 bg-violet-600/30 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold">{score} / {qs.length}</p>
          <p className="text-sm text-white/70 mt-1">
            {score === qs.length ? "Perfect! Sab sahi!" : score >= qs.length / 2 ? "Bohat khoob! Thodi aur practice." : "Koi baat nahi, dobara try karo."}
          </p>
          <button onClick={() => setPicked(qs.map(() => null))}
            className="mt-3 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Dobara Khelo</button>
        </div>
      )}
    </div>
  );
}
