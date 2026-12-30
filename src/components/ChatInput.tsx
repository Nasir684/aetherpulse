"use client";
import { useId, useState } from "react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder?: string;
  buttonText?: string;
  onFile?: (file: File) => void;
};

export default function ChatInput({ value, onChange, onSend, placeholder = "Ask anything...", onFile }: Props) {
  const uid = useId().replace(/:/g, "");
  const fileId = `file-${uid}`;
  const cameraId = `camera-${uid}`;
  const [listening, setListening] = useState(false);

  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice is browser me nahi chalta. Chrome use karo."); return; }
    const rec = new SR();
    rec.lang = "ur-PK";
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      onChange(value ? value + " " + text : text);
    };
    rec.start();
  };

  return (
    <div className="flex items-center gap-1 w-full bg-white/[0.06] border border-white/10 rounded-full pl-2 pr-1.5 py-1.5 focus-within:border-white/25">
      <label htmlFor={fileId} className="w-9 h-9 rounded-full shrink-0 text-base flex items-center justify-center cursor-pointer hover:bg-white/10" title="Upload">📎</label>
      <input id={fileId} type="file" accept="image/*,.pdf,.txt,.doc,.docx" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ""; }} />

      <label htmlFor={cameraId} className="w-9 h-9 rounded-full shrink-0 text-base flex items-center justify-center cursor-pointer hover:bg-white/10" title="Capture">📷</label>
      <input id={cameraId} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ""; }} />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSend(); }}
        placeholder={listening ? "Sun raha hun..." : placeholder}
        type="text"
        name="aether-chat-input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="go"
        inputMode="text"
        data-lpignore="true"
        data-1p-ignore="true"
        className="flex-1 min-w-0 bg-transparent px-1 py-2 outline-none text-base placeholder:text-white/30 select-text"
      />

      <button type="button" onClick={startVoice} className={`w-9 h-9 rounded-full shrink-0 text-base flex items-center justify-center hover:bg-white/10 ${listening ? "bg-red-600" : ""}`} title="Voice">🎤</button>

      <button type="button" onClick={onSend} className="w-9 h-9 rounded-full shrink-0 bg-white text-black text-base font-bold flex items-center justify-center" title="Send">↑</button>
    </div>
  );
}
