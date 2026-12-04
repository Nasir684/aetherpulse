// components/ChatBox.tsx — AI Chat (free tier / fallback)
"use client";
import { useState, useRef, useEffect } from "react";

type Msg = { role: "user" | "ai"; text: string };

export default function ChatBox() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "ai", text: "Salam! 👋 Main Aether hoon. Kisi bhi topic par poochho — main Galaxy, Stars aur Moons bana dunga. Try: 'Photosynthesis' ya 'Business in DI Khan'" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q }) });
      const data = await res.json();
      setMsgs((m) => [...m, { role: "ai", text: data.reply || "Sorry, try again." }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: "Network error. Try again." }]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[520px] bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "bg-purple-600 ml-auto text-white" : "bg-white/10 text-white/90"}`}>
            {m.text}
          </div>
        ))}
        {loading && <div className="bg-white/10 p-3 rounded-2xl text-sm w-fit animate-pulse">Aether soch raha hai... ✨</div>}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {["Photosynthesis", "Business in DI Khan", "Quran", "Shoes Offer", "Study Tips"].map((s) => (
          <button key={s} onClick={() => send(s)} className="text-xs bg-white/10 px-3 py-1.5 rounded-full whitespace-nowrap hover:bg-white/20">{s}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 p-3 border-t border-white/10">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Kuch bhi poochho..." className="flex-1 p-3 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" />
        <button className="bg-purple-600 px-5 rounded-xl font-bold text-sm">Send ➤</button>
      </form>
    </div>
  );
}
