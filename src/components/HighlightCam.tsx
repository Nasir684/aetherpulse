// src/components/HighlightCam.tsx
"use client";
import { useRef, useState } from "react";

export default function HighlightCam(props: any) {
  const studentClass = props?.studentClass || "Class 7";
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [box, setBox] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // This function removes any JSON like {"box": null} from text
  const cleanText = (t: string) => {
    if (!t) return "";
    let clean = t;
    // Remove ```json ... ``` blocks
    clean = clean.replace(/```json[\s\S]*?```/g, "");
    clean = clean.replace(/```[\s\S]*?```/g, "");
    // Remove {"box": ...} objects
    clean = clean.replace(/\{"box"[^}]*\}/g, "");
    clean = clean.replace(/\{"box"[\s\S]*?\}/g, "");
    // Remove ** markdown
    clean = clean.replace(/\*\*/g, "");
    return clean.trim();
  };

  const handleFile = async (f: File) => {
    setLoading(true);
    setMessage("");
    setBox(null);
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(f);
      });
      const res = await fetch("/api/highlight-cam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, studentClass }),
      });
      const data = await res.json();
      // Never show raw JSON. Only show clean message.
      if (data?.box) setBox(data.box);
      const raw = data?.message || data?.text || data?.result || "";
      const cleaned = cleanText(typeof raw === "string" ? raw : "");
      if (cleaned) {
        setMessage(cleaned);
      } else if (data?.box) {
        setMessage("Mil gaya! Upar wale box mein dekho.");
      } else {
        setMessage("Is photo mein important cheez nahi mili. Thoda paas se saaf photo lo.");
      }
    } catch {
      setMessage("Photo parhne mein masla hua. Dobara try karo.");
    }
    setLoading(false);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">🔍 Important Dhoondo</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Photo lo, Aether important hissa dhoond kar batayega.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">🔍 Important Dhoondo</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      <button onClick={() => fileRef.current?.click()} disabled={loading} className="w-full mt-2 bg-violet-600 py-2.5 rounded-lg text-xs disabled:opacity-50">
        {loading ? "Dhoond raha..." : "📸 Photo Lo / Upload Karo"}
      </button>

      {message && (
        <div className="mt-3 bg-black/30 rounded-xl p-3">
          <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{message}</p>
          {box && <p className="text-[11px] text-emerald-300 mt-1">Box mil gaya - Photo mein highlight dekho.</p>}
        </div>
      )}
    </div>
  );
}
