// src/components/VoiceTools.tsx
"use client";
import { useState, useRef } from "react";

export function MicButton(props: any) {
  const [listening, setListening] = useState(false);
  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice typing is not available in this browser. Please use Chrome."); return; }
    const rec = new SR();
    rec.lang = "ur-PK";
    rec.interimResults = false;
    rec.onresult = (e: any) => props.onText(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };
  return (
    <button onClick={start} title="Speak to type" className={listening ? "bg-red-600 w-11 h-11 rounded-full text-lg shrink-0" : "bg-white/10 w-11 h-11 rounded-full text-lg shrink-0"}>
      {listening ? "●" : "🎤"}
    </button>
  );
}

function detectLang(text: string) {
  if (/[\u0600-\u06FF]/.test(text)) return "ur";
  const t = " " + text.toLowerCase() + " ";
  const roman = /\b(kya|kyun|kaise|hai|hain|hota|mein|aur|batao|samjhao|mujhe|mera|meri|aap|tum|yeh|woh|nahi|karo|chahiye|wala|bhi|toh|phir|abhi|dekho|socho)\b/;
  if (roman.test(t)) return "hi";
  return "en";
}

function chunksOf(text: string) {
  const parts = text.match(/[^.!?؟]+[.!?؟]*/g) || [text];
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if ((cur + p).length > 180) {
      if (cur.trim()) out.push(cur.trim());
      cur = p;
    } else {
      cur += p;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function ReadAloudButton(props: any) {
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  const stop = () => {
    stopRef.current = true;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    speechSynthesis.cancel();
    setSpeaking(false);
  };

  const fallbackSpeak = (clean: string, lang: string) => {
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = lang === "ur" ? "ur-PK" : lang === "hi" ? "hi-IN" : "en-US";
    u.rate = 0.9;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    speechSynthesis.speak(u);
  };

  const speak = async () => {
    const clean = String(props.text || "")
      .replace(/^(Aether:|You:|Black Hole:)/, "")
      .replace(/\*\*/g, "")
      .replace(/\[[A-Z]+\]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1200);
    if (!clean) return;
    const lang = detectLang(clean);
    stopRef.current = false;
    setSpeaking(true);
    const parts = chunksOf(clean);
    for (const part of parts) {
      if (stopRef.current) return;
      try {
        const res = await fetch("/api/tts?lang=" + lang + "&text=" + encodeURIComponent(part));
        if (!res.ok) throw new Error("tts");
        const blob = await res.blob();
        if (stopRef.current) return;
        const url = URL.createObjectURL(blob);
        await new Promise<void>((resolve) => {
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
          audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
          audio.play().catch(() => resolve());
        });
      } catch {
        fallbackSpeak(part, lang);
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    if (!stopRef.current) setSpeaking(false);
  };

  return (
    <button onClick={() => (speaking ? stop() : speak())} className="text-xs bg-white/10 px-2 py-1 rounded-full">
      {speaking ? "Stop" : "🔊 Listen"}
    </button>
  );
}
