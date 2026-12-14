// src/components/VisualMemory.tsx
"use client";
import { useEffect, useState } from "react";

export default function VisualMemory({ student }: { student: string }) {
  const [items, setItems] = useState<any[]>([]);
  async function load() {
    const r = await fetch(`/api/visual-memory?student=${encodeURIComponent(student)}`).then(r => r.json()).catch(() => null);
    if (r?.items) setItems(r.items);
  }
  useEffect(() => { load(); }, [student]);
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">👁️ Visual Memory - Kahan Dekha Tha?</p>
      <p className="text-[11px] text-white/50 mb-2">Live Camera se "Yaad Rakho" dabane par yahan save hoga. 7 din tak yaad rahega.</p>
      <button onClick={load} className="bg-white/10 px-3 py-1.5 rounded-full text-xs mb-2">🔄 Refresh</button>
      {items.length === 0 && <p className="text-[11px] text-amber-300">Abhi kuch yaad nahi. Live Camera se koi cheez dikha kar "Yaad Rakho" dabao.</p>}
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2 bg-black/20 rounded-lg p-2">
            {it.frame && <img src={it.frame} className="w-16 h-12 rounded object-cover" />}
            <div><p className="text-xs font-medium">{it.label}</p><p className="text-[11px] text-white/60">{it.desc}</p><p className="text-[10px] text-white/40">⏰ {it.time} - {it.date}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
