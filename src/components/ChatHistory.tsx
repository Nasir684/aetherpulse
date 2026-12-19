"use client";
import { useState, useEffect } from "react";

export function saveChat(id: string, messages: string[]) {
  if (!messages.length) return;
  try {
    const all = JSON.parse(localStorage.getItem("aether_chats") || "[]");
    const rest = all.filter((c: any) => c.id !== id);
    rest.unshift({ id, messages, date: new Date().toISOString() });
    localStorage.setItem("aether_chats", JSON.stringify(rest.slice(0, 30)));
  } catch {}
}

export function loadChat(id: string): string[] {
  try {
    const all = JSON.parse(localStorage.getItem("aether_chats") || "[]");
    const found = all.find((c: any) => c.id === id);
    return Array.isArray(found?.messages) ? found.messages : [];
  } catch {
    return [];
  }
}

export function clearChat(id: string) {
  try {
    const all = JSON.parse(localStorage.getItem("aether_chats") || "[]");
    localStorage.setItem("aether_chats", JSON.stringify(all.filter((c: any) => c.id !== id)));
  } catch {}
}

export default function ChatHistory(props: any) {
  const [chats, setChats] = useState<any[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    try { setChats(JSON.parse(localStorage.getItem("aether_chats") || "[]")); } catch {}
  }, []);
  const filtered = chats.filter((c) => c.messages.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Past Chats</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search old chats... fractions" className="w-full bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none mt-3" />
      <div className="mt-3 space-y-2">
        {filtered.length === 0 && <p className="text-xs text-white/40">No chat found.</p>}
        {filtered.map((c, i) => (
          <button key={i} onClick={() => props.onLoad(c.messages)} className="w-full text-left bg-white/5 rounded-xl p-3">
            <p className="text-sm">{c.id} - {new Date(c.date).toLocaleDateString()}</p>
            <p className="text-xs text-white/50 mt-1">{c.messages[c.messages.length - 1]}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
