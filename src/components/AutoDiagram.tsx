// src/components/AutoDiagram.tsx
"use client";
import { useState } from "react";

type Box = { label: string; desc?: string; x: number; y: number };
type Arrow = { from: number; to: number; label?: string };

export default function AutoDiagram({ topic, studentClass }: { topic: string; studentClass: string }) {
  const [data, setData] = useState<{ title: string; boxes: Box[]; arrows: Arrow[]; note: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [customTopic, setCustomTopic] = useState(topic);

  async function make(t: string) {
    if (!t.trim()) return;
    setLoading(true); setData(null);
    const res = await fetch("/api/diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: t, studentClass }),
    });
    const d = await res.json();
    setLoading(false);
    if (d.ok) setData(d);
  }

  // Box position: x 0-100 -> SVG 0-340, y 0-200 -> SVG 0-220
  const bx = (x: number) => 10 + (x / 100) * 280;
  const by = (y: number) => 10 + (y / 200) * 180;

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🎨 Auto-Diagram</p>
      <p className="text-[11px] text-white/50 mb-2">Kisi bhi topic ka diagram banao - Free, instant, no image API</p>

      <div className="flex gap-2 mb-2">
        <input value={customTopic} onChange={e => setCustomTopic(e.target.value)} placeholder="e.g. Photosynthesis, Water Cycle, Fractions" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={() => make(customTopic)} disabled={loading} className="bg-violet-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">
          {loading ? "Ban raha..." : "Diagram Banao"}
        </button>
      </div>

      {loading && <p className="text-xs text-amber-300">⏳ Gemini diagram bana raha hai...</p>}

      {data && (
        <div className="bg-white rounded-xl p-2 mt-2">
          <p className="text-black text-center text-sm font-bold">{data.title}</p>
          <svg viewBox="0 0 340 220" className="w-full h-auto">
            {/* Arrows first, so boxes on top */}
            {data.arrows?.map((a, i) => {
              const f = data.boxes[a.from]; const t = data.boxes[a.to];
              if (!f || !t) return null;
              const x1 = bx(f.x) + 30, y1 = by(f.y) + 20;
              const x2 = bx(t.x) + 30, y2 = by(t.y);
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7c3aed" strokeWidth="2" markerEnd="url(#arrow)" />
                  {a.label && <text x={(x1 + x2) / 2 + 4} y={(y1 + y2) / 2 - 4} fontSize="9" fill="#7c3aed" fontWeight="bold">{a.label}</text>}
                </g>
              );
            })}
            <defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#7c3aed" /></marker></defs>
            {data.boxes?.map((b, i) => (
              <g key={i}>
                <rect x={bx(b.x)} y={by(b.y)} width="60" height="40" rx="10" fill={i === 0 ? "#ede9fe" : "#ecfdf5"} stroke="#7c3aed" strokeWidth="1.5" />
                <text x={bx(b.x) + 30} y={by(b.y) + 18} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#111">{b.label.slice(0, 12)}</text>
                {b.desc && <text x={bx(b.x) + 30} y={by(b.y) + 32} textAnchor="middle" fontSize="8" fill="#555">{b.desc.slice(0, 14)}</text>}
              </g>
            ))}
          </svg>
          <p className="text-black/70 text-xs text-center mt-1">💡 {data.note}</p>
          <p className="text-black/40 text-[10px] text-center mt-1">Screenshot lo → WhatsApp par share karo</p>
        </div>
      )}
    </div>
  );
}
