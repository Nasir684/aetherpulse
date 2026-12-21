// src/components/Routines.tsx
"use client";
import { useState, useEffect } from "react";
import { loadRoutines, saveRoutines, isDue, Routine } from "@/lib/automation";

const TUTOR_PRESETS = [
  { name: "Daily Revision Quiz", prompt: "Give me a 5 question revision quiz on what I studied yesterday, one question at a time.", every: "daily" as const },
  { name: "Weekly Test", prompt: "Give me a 10 MCQ weekly test on this week's topics.", every: "weekly" as const },
  { name: "Parent Report", prompt: "Make this week's parent report: what was studied, where the student is weak, and the next plan.", every: "weekly" as const },
];

const PRO_PRESETS = [
  { name: "Daily News Brief", prompt: "News brief: give me a short brief of today's important Pakistan and world news, why it matters.", every: "daily" as const },
  { name: "Daily Content Ideas", prompt: "Give me 5 social media content ideas for today, with hooks.", every: "daily" as const },
  { name: "Weekly Research Brief", prompt: "Give me a weekly research brief on AI in education: summary, key facts, different views, sources to check, my next step.", every: "weekly" as const },
  { name: "Weekly Business Review", prompt: "Review my week as AetherPulse founder: what to continue, what to stop, what to start next week. Ask me what I did this week first.", every: "weekly" as const },
];

export default function Routines(props: any) {
  const mode = props.mode === "pro" ? "pro" : "tutor";
  const presets = mode === "pro" ? PRO_PRESETS : TUTOR_PRESETS;
  const [list, setList] = useState<Routine[]>([]);
  useEffect(() => { setList(loadRoutines(mode)); }, [mode]);
  const update = (l: Routine[]) => { setList(l); saveRoutines(l, mode); };

  const add = (p: any) => {
    if (list.some((r) => r.name === p.name)) return;
    update([{ id: Date.now(), ...p, lastRun: "" }, ...list]);
  };

  const run = (r: Routine) => {
    update(list.map((x) => (x.id === r.id ? { ...x, lastRun: new Date().toISOString() } : x)));
    props.onPick(r.prompt);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">{mode === "pro" ? "Pro Routines" : "Tutor Routines"}</p>
      <p className="text-xs text-white/50 mt-1">When a routine is due, it will show a red dot here. Run sends it immediately.</p>
      <div className="flex gap-2 mt-3 flex-wrap">
        {presets.map((p) => {
          const added = list.some((r) => r.name === p.name);
          return (
            <button key={p.name} onClick={() => add(p)} disabled={added} className={added ? "text-[11px] bg-emerald-600/30 text-emerald-300 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}>
              {added ? "✓ " : "+ "}{p.name}
            </button>
          );
        })}
      </div>
      <div className="mt-3 space-y-2">
        {list.length === 0 && <p className="text-xs text-white/40">No routines yet. Add one from above.</p>}
        {list.map((r) => (
          <div key={r.id} className="flex justify-between items-center bg-white/5 rounded-xl px-3 py-2.5">
            <p className="text-sm">{isDue(r) ? "🔴 " : "✅ "}{r.name} <span className="text-[11px] text-white/40">({r.every})</span></p>
            <div className="flex gap-2 shrink-0 ml-2">
              <button onClick={() => run(r)} className="text-xs bg-violet-600 px-3 py-1.5 rounded-full">Run</button>
              <button onClick={() => update(list.filter((x) => x.id !== r.id))} className="text-xs bg-red-600/20 text-red-300 px-2 py-1.5 rounded-full">✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
