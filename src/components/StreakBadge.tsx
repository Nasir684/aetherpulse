"use client";
import { useEffect, useState } from "react";
import { getStreak } from "@/lib/streak";

export default function StreakBadge() {
  const [s, setS] = useState<{ count: number; best: number; activeToday: boolean } | null>(null);

  useEffect(() => {
    const read = () => setS(getStreak());
    read();
    const t = setInterval(read, 3000);
    return () => clearInterval(t);
  }, []);

  if (!s) return null;
  return (
    <span
      className={s.activeToday
        ? "text-[11px] bg-orange-600/25 text-orange-200 border border-orange-400/30 px-2.5 py-1 rounded-full"
        : "text-[11px] bg-white/10 text-white/50 px-2.5 py-1 rounded-full"}
      title={"Best streak: " + s.best + " din"}
    >
      🔥 {s.count} din
    </span>
  );
}
