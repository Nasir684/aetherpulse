"use client";
import { useId } from "react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder?: string;
  buttonText?: string;
  onFile?: (file: File) => void;
};

export default function ChatInput({ value, onChange, onSend, placeholder = "Ask anything...", buttonText = "Send", onFile }: Props) {
  const uid = useId().replace(/:/g, "");
  const fileId = `file-${uid}`;
  const cameraId = `camera-${uid}`;

  return (
    <div className="flex gap-2 w-full items-center">
      <label htmlFor={fileId} className="w-10 h-10 rounded-full bg-white/10 shrink-0 text-base flex items-center justify-center cursor-pointer" title="Upload">📎</label>
      <input id={fileId} type="file" accept="image/*,.pdf,.txt,.doc,.docx" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ""; }} />

      <label htmlFor={cameraId} className="w-10 h-10 rounded-full bg-white/10 shrink-0 text-base flex items-center justify-center cursor-pointer" title="Capture">📷</label>
      <input id={cameraId} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ""; }} />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSend(); }}
        placeholder={placeholder}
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
        className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30 select-text"
      />
      <button type="button" onClick={onSend} className="bg-violet-600 px-4 sm:px-5 rounded-full text-sm shrink-0 font-medium h-11">{buttonText}</button>
    </div>
  );
}
