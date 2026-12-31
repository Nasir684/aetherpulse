// src/components/VoiceTools.tsx
"use client";
import { useState } from "react";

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

function detectSpeechLang(text: string) {
  if (/[\u0600-\u06FF]/.test(text)) return "ur-PK";
  const t = " " + text.toLowerCase() + " ";
  const roman = /\b(kya|kyun|kaise|hai|hain|hota|mein|aur|batao|samjhao|mujhe|mera|meri|aap|tum|yeh|woh|nahi|karo|chahiye|wala|bhi|toh|phir|abhi|dekho|socho|batao)\b/;
  if (roman.test(t)) return "roman";
  return "en-US";
}

function pickVoice(lang: string) {
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return null;
  const score = (v: SpeechSynthesisVoice) => {
    let s = 0;
    const name = v.name.toLowerCase();
    const vl = v.lang.toLowerCase();
    if (lang === "ur-PK") {
      if (vl.startsWith("ur")) s += 50;
      else if (vl.startsWith("hi")) s += 20;
    } else if (lang === "roman") {
      if (vl.startsWith("hi")) s += 50;
      else if (vl.startsWith("ur")) s += 30;
      else if (vl.startsWith("en-in")) s += 20;
    } else {
      if (vl.startsWith("en")) s += 50;
    }
    if (name.includes("natural")) s += 30;
    if (name.includes("neural")) s += 30;
    if (name.includes("google")) s += 20;
    if (name.includes("microsoft")) s += 15;
    if (name.includes("female") || name.includes("zira") || name.includes("aria") || name.includes("jenny")) s += 5;
    return s;
  };
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}

export function ReadAloudButton(props: any) {
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    const clean = String(props.text || "")
      .replace(/^(Aether:|You:|Black Hole:)/, "")
      .replace(/\*\*/g, "")
      .replace(/\[[A-Z]+\]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1200);
    if (!clean) return;
    const lang = detectSpeechLang(clean);
    const voice = pickVoice(lang);
    const chunks = clean.match(/[^.!?؟]+[.!?؟]*/g) || [clean];
    let done = 0;
    setSpeaking(true);
    chunks.forEach((chunk) => {
      const u = new SpeechSynthesisUtterance(chunk.trim());
      u.lang = lang === "roman" ? "hi-IN" : lang;
      if (voice) u.voice = voice;
      u.rate = lang === "en-US" ? 0.95 : 0.88;
      u.pitch = 1.05;
      u.onend = () => { done++; if (done >= chunks.length) setSpeaking(false); };
      u.onerror = () => { done++; if (done >= chunks.length) setSpeaking(false); };
      speechSynthesis.speak(u);
    });
  };

  const toggle = () => {
    if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; }
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.onvoiceschanged = () => { speechSynthesis.onvoiceschanged = null; speak(); };
      speechSynthesis.getVoices();
      setTimeout(() => { if (!speechSynthesis.speaking) speak(); }, 400);
      return;
    }
    speak();
  };

  return <button onClick={toggle} className="text-xs bg-white/10 px-2 py-1 rounded-full">{speaking ? "Stop" : "🔊 Listen"}</button>;
}
