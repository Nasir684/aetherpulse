// src/components/VoiceTools.tsx
"use client";
import { useState } from "react";

export function MicButton(props: any) {
  const [listening, setListening] = useState(false);
  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice typing is not available in this browser. Please use Chrome."); return; }
    const rec = new SR();
    rec.lang = "en-PK";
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

export function ReadAloudButton(props: any) {
  const [speaking, setSpeaking] = useState(false);
  const toggle = () => {
    if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; }
    const clean = String(props.text || "").replace(/^(Aether:|You:)/, "").slice(0, 900);
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "en-US";
    u.rate = 0.92;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(u);
  };
  return <button onClick={toggle} className="text-xs bg-white/10 px-2 py-1 rounded-full">{speaking ? "Stop" : "🔊 Listen"}</button>;
}
