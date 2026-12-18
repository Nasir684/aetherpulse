// src/components/MemoryScreen.tsx
"use client";
import { useState, useEffect } from "react";

export function loadMemoryText(): string {
  try {
    const list = JSON.parse(localStorage.getItem("aether_memory_items") || "[]");
    return list.length ? "STUDENT MEMORY. Remember these facts: " + list.join("; ") : "";
  } catch { return ""; }
}

export default function MemoryScreen() {
  const [items, setItems] = useState<string[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("aether_memory_items") || "[]")); } catch {}
  }, []);

  const save = (list: string[]) => {
    setItems(list);
    try { localStorage.setItem("aether_memory_items", JSON.stringify(list)); } catch {}
  };

  const add = () => {
    if (!text.trim()) return;
    save([text.trim(), ...items]);
    setText("");
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Memory</p>
      <p className="text-xs text-white/50 mt-1">The AI will remember this. Write weak topics, for example: Weak in fractions. Exam on 20 Dec.</p>
      <div className="flex gap-2 mt-3">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add(); }} placeholder="Something to remember..." className="flex-1 bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none min-w-0" />
        <button onClick={add} className="bg-violet-600 px-4 py-2.5 rounded-full text-sm font-medium shrink-0">Add</button>
      </div>
      <div className="mt-3 space-y-2">
        {items.length === 0 && <p className="text-xs text-white/40">Memory is empty.</p>}
        {items.map((i, idx) => (
          <div key={idx} className="flex justify-between items-center bg-white/5 rounded-xl px-3 py-2.5">
            <p className="text-sm">{i}</p>
            <button onClick={() => save(items.filter((_, x) => x !== idx))} className="text-xs bg-red-600/20 text-red-300 px-2 py-1 rounded-full shrink-0 ml-2">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
