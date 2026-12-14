// src/components/ToolsWidget.tsx
"use client";
import { useState } from "react";

export default function ToolsWidget() {
  const [q, setQ] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!q.trim()) return;
    setLoading(true); setResult("");
    const res = await fetch("/api/tools", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) });
    const d = await res.json(); setLoading(false);
    setResult(d.ok ? d.text : "❌ " + d.error + " - Try: Kal D.I. Khan ka mausam?");
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🌦️ Tools - Mausam + Quick Info</p>
      <div className="flex gap-2 mt-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. Kal D.I. Khan ka mausam? Lahore ka mausam?" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={ask} disabled={loading} className="bg-sky-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "..." : "Check"}</button>
      </div>
      {result && <p className="text-xs mt-2 whitespace-pre-wrap bg-black/20 rounded-lg p-3 leading-relaxed">{result}</p>}
    </div>
  );
}
