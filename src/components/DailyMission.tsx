// src/components/DailyMission.tsx
"use client";
import { useState, useEffect } from "react";
import { dueRevisions, completeRevision } from "@/lib/automation";

export default function DailyMission(props: any) {
  const [due, setDue] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [gap, setGap] = useState(0);

  useEffect(() => {
    setDue(dueRevisions());
    try {
      const data = JSON.parse(localStorage.getItem("aether_activity") || "{}");
      const days = Object.keys(data).sort().reverse();
      if (days.length) setGap(Math.floor((Date.now() - new Date(days[0]).getTime()) / 86400000));
      let s = 0;
      const d = new Date();
      while (data[d.toISOString().slice(0, 10)]) { s++; d.setDate(d.getDate() - 1); }
      setStreak(s);
    } catch {}
  }, []);

  return (
    <div className="bg-gradient-to-br from-violet-600/30 to-white/5 border border-violet-500/30 rounded-xl p-4">
      <p className="text-sm font-bold">Daily Mission {streak > 0 && <span className="text-amber-300">- {streak} day streak</span>}</p>
      {gap >= 2 && <p className="text-xs text-amber-200 mt-2">No study for {gap} days. Do a quick 2 minute quiz to save your streak.</p>}
      {due.length > 0 ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-white/60">Revision due today:</p>
          {due.slice(0, 3).map((r, i) => (
            <button
              key={i}
              onClick={() => { completeRevision(r.topic); props.onPick("Give me a revision test on this topic: " + r.topic + ". Ask 5 questions, one by one."); }}
              className="w-full bg-violet-600 py-2.5 rounded-xl text-sm font-medium text-left px-3"
            >
              Start {r.topic} revision
            </button>
          ))}
        </div>
      ) : (
        <button onClick={() => props.onPick("Give me today's daily mission: teach me one new topic, then ask me 3 questions.")} className="w-full bg-violet-600 py-2.5 rounded-xl text-sm font-medium mt-3">
          Start today's mission
        </button>
      )}
    </div>
  );
}
