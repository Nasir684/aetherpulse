// src/components/TeachMode.tsx
"use client";
import { useState, useEffect } from "react";

type Step = { id: string; title: string; text: string; speak?: string };

export default function TeachMode({ steps, onDone }: { steps: Step[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const current = steps[index];

  useEffect(() => {
    if (!current) onDone();
  }, [current, onDone]);

  useEffect(() => {
    return () => window.speechSynthesis?.cancel();
  }, []);

  const stopVoice = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const speak = () => {
    if (!current) return;
    if (speaking) { stopVoice(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(current.speak || current.text);
    u.lang = "en-US";
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  if (!current) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 pointer-events-none">
      <div className="w-full max-w-md bg-[#1a1d28] border border-violet-500/40 rounded-2xl p-4 shadow-2xl pointer-events-auto">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Teach Me - {index + 1} / {steps.length}</p>
          <button onClick={() => { stopVoice(); onDone(); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Skip</button>
        </div>
        <div className="flex gap-1 mt-2">
          {steps.map((s, i) => (
            <div key={s.id} className={`h-1 flex-1 rounded-full ${i <= index ? "bg-violet-500" : "bg-white/15"}`} />
          ))}
        </div>
        <h3 className="text-base font-semibold mt-3">{current.title}</h3>
        <p className="text-sm text-white/70 mt-1 leading-relaxed">{current.text}</p>
        <button onClick={speak} className="w-full mt-3 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">{speaking ? "Stop Voice" : "Listen"}</button>
        <div className="flex gap-2 mt-2">
          <button onClick={() => { stopVoice(); setIndex(Math.max(0, index - 1)); }} disabled={index === 0} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm disabled:opacity-40">Back</button>
          {index < steps.length - 1 ? (
            <button onClick={() => { stopVoice(); setIndex(index + 1); }} className="flex-1 bg-white text-black py-2.5 rounded-xl text-sm font-medium">Next</button>
          ) : (
            <button onClick={() => { stopVoice(); onDone(); }} className="flex-1 bg-white text-black py-2.5 rounded-xl text-sm font-medium">Done</button>
          )}
        </div>
      </div>
    </div>
  );
}
