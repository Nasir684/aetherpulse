// src/components/Recap.tsx
"use client";
import { useState, useEffect } from "react";

export function trackActivity() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const data = JSON.parse(localStorage.getItem("aether_activity") || "{}");
    data[today] = (data[today] || 0) + 1;
    localStorage.setItem("aether_activity", JSON.stringify(data));
  } catch {}
}

export default function Recap() {
  const [data, setData] = useState<any>({});
  useEffect(() => {
    try { setData(JSON.parse(localStorage.getItem("aether_activity") || "{}")); } catch {}
  }, []);
  const days = Object.keys(data).sort().reverse();
  const total = days.reduce((s, d) => s + data[d], 0);
  let streak = 0;
  const d = new Date();
  while (data[d.toISOString().slice(0, 10)]) { streak++; d.setDate(d.getDate() - 1); }
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">My Progress</p>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        <div className="bg-white/5 rounded-xl p-3"><p className="text-xl font-bold">{streak}</p><p className="text-[11px] text-white/50">Day Streak</p></div>
        <div className="bg-white/5 rounded-xl p-3"><p className="text-xl font-bold">{total}</p><p className="text-[11px] text-white/50">Total Questions</p></div>
        <div className="bg-white/5 rounded-xl p-3"><p className="text-xl font-bold">{days.length}</p><p className="text-[11px] text-white/50">Study Days</p></div>
      </div>
      <div className="mt-3 space-y-1">
        {days.slice(0, 7).map((day) => (
          <div key={day} className="flex justify-between text-xs text-white/60"><span>{day}</span><span>{data[day]} questions</span></div>
        ))}
      </div>
    </div>
  );
}
