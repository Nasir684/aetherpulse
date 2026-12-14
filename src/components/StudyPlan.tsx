// src/components/StudyPlan.tsx
"use client";
import { useState } from "react";

export default function StudyPlan({ studentClass }: { studentClass: string }) {
  const [diary, setDiary] = useState("");
  const [plan, setPlan] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function make() {
    if (!diary.trim()) { alert("Diary / Syllabus likho ya paste karo"); return; }
    setLoading(true); setPlan([]);
    const res = await fetch("/api/study-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ diaryText: diary, studentClass, days: 7 }) });
    const d = await res.json(); setLoading(false);
    if (d.ok) setPlan(d.plan); else alert(d.error);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">📅 Study Plan - 7 Din Ka Plan</p>
      <p className="text-[11px] text-white/50 mb-2">Diary / Syllabus paste karo, Aether 7-din ka plan banayega</p>
      <textarea value={diary} onChange={e => setDiary(e.target.value)} placeholder="Diary likho... e.g. Math Ch 4, Science Ch 5, English Essay..." className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none min-h-[60px]" />
      <button onClick={make} disabled={loading} className="mt-2 bg-teal-600 px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">{loading ? "Bana raha..." : "📅 Plan Banao"}</button>
      {plan.length > 0 && (
        <div className="mt-3 space-y-2">
          {plan.map((p, i) => (
            <div key={i} className="bg-black/20 rounded-lg p-3">
              <p className="text-xs font-bold">{p.day}</p>
              {p.tasks?.map((t: string, j: number) => <p key={j} className="text-xs mt-1">• {t}</p>)}
              {p.tip && <p className="text-[11px] text-emerald-300 mt-1">💡 {p.tip}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
