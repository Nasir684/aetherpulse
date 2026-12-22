// src/components/DailyMission.tsx
"use client";
import { useState, useEffect } from "react";
import { dueRevisions, completeRevision } from "@/lib/automation";

const localDate = (d: Date) => {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
};

export default function DailyMission(props: any) {
  const [due, setDue] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [gap, setGap] = useState(0);

  const refresh = () => {
    const seen = new Set<string>();
    const clean = dueRevisions().filter((r: any) => {
      const k = String(r.topic || "").trim().toLowerCase();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    setDue(clean);
  };

  useEffect(() => {
    refresh();
    try {
      const data = JSON.parse(localStorage.getItem("aether_activity") || "{}");
      const days = Object.keys(data).sort().reverse();
      if (days.length) {
        const last = new Date(days[0] + "T00:00:00");
        const now = new Date(localDate(new Date()) + "T00:00:00");
        setGap(Math.floor((now.getTime() - last.getTime()) / 86400000));
      }
      let s = 0;
      const d = new Date();
      if (!data[localDate(d)]) d.setDate(d.getDate() - 1);
      while (data[localDate(d)]) { s++; d.setDate(d.getDate() - 1); }
      setStreak(s);
    } catch {}
  }, []);

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">🔥 Daily Mission{streak > 0 && <span className="text-amber-300 text-xs"> · {streak} day streak</span>}</p>
      {gap >= 2 && <p className="text-xs text-amber-200 mt-1">No study for {gap} days. Quick 2 minute quiz to save your streak.</p>}
      {due.length > 0 ? (
        <div className="mt-2 space-y-1.5">
          <p className="text-[11px] text-white/50">Revision due today. Tap Done only after finishing.</p>
          {due.slice(0, 3).map((r) => (
            <div key={r.topic} className="flex items-center gap-2 bg-white/5 rounded-lg px-2.5 py-2">
              <p className="flex-1 text-xs truncate">{r.topic} revision</p>
              <button onClick={() => props.onPick("Give me a revision test on this topic: " + r.topic + ". Ask 5 questions, one by one.")} className="text-[11px] bg-violet-600 px-3 py-1.5 rounded-full shrink-0">Start</button>
              <button onClick={() => { completeRevision(r.topic); refresh(); }} className="text-[11px] bg-emerald-600/20 text-emerald-300 px-3 py-1.5 rounded-full shrink-0">Done</button>
            </div>
          ))}
        </div>
      ) : (
        <button onClick={() => props.onPick("Give me today's daily mission: teach me one new topic, then ask me 3 questions.")} className="text-xs bg-violet-600 px-4 py-2 rounded-full mt-2">
          Start today's mission
        </button>
      )}
    </div>
  );
}
