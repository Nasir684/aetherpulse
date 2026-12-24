"use client";

import { useState } from "react";
import { speakInterruptible, startListening, stopListening, stopSpeaking, voiceSupported } from "@/lib/realtimeVoice";

export default function RealtimeVoicePanel({
  lastAnswer,
  onSend,
}: {
  lastAnswer: string;
  onSend: (text: string) => void;
}) {
  const [state, setState] = useState("Tap Talk, speak, Aether will answer. Tap Talk again to interrupt.");
  const [live, setLive] = useState(false);

  const talk = () => {
    stopSpeaking();
    setLive(true);
    startListening(
      (text) => {
        setLive(false);
        setState("You said: " + text);
        onSend(text);
      },
      setState
    );
  };

  const stopAll = () => {
    stopListening();
    stopSpeaking();
    setLive(false);
    setState("Stopped.");
  };

  const readLast = () => {
    if (!lastAnswer) {
      setState("No answer yet. Ask first.");
      return;
    }
    setState("Speaking... tap Talk to interrupt.");
    speakInterruptible(lastAnswer, () => setState("Finished speaking."));
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🎙️ Realtime Voice</p>
        <p className="text-xs text-white/60">{voiceSupported() ? state : "Voice needs Chrome browser with mic permission."}</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={talk} className={live ? "text-xs bg-red-600 px-4 py-2 rounded-full font-bold" : "text-xs bg-emerald-600 px-4 py-2 rounded-full font-bold"}>
          {live ? "Listening..." : "🎤 Talk / Interrupt"}
        </button>
        <button onClick={readLast} className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold">
          🔊 Read Last Answer
        </button>
        <button onClick={stopAll} className="text-xs bg-white/10 px-4 py-2 rounded-full">
          Stop
        </button>
      </div>
    </div>
  );
}
