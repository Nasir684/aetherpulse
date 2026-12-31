// src/lib/streak.ts
const KEY = "aether_streak";

type StreakData = { count: number; lastDay: string; best: number };

function todayStr(d = new Date()) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function load(): StreakData {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw.count === "number") return raw;
  } catch {}
  return { count: 0, lastDay: "", best: 0 };
}

export function getStreak(): StreakData & { activeToday: boolean } {
  const s = load();
  const today = todayStr();
  const yesterday = todayStr(new Date(Date.now() - 86400000));
  const alive = s.lastDay === today || s.lastDay === yesterday;
  return { ...s, count: alive ? s.count : 0, activeToday: s.lastDay === today };
}

export function touchStreak(): StreakData & { activeToday: boolean } {
  const s = load();
  const today = todayStr();
  const yesterday = todayStr(new Date(Date.now() - 86400000));
  if (s.lastDay === today) return { ...s, activeToday: true };
  const count = s.lastDay === yesterday ? s.count + 1 : 1;
  const next: StreakData = { count, lastDay: today, best: Math.max(s.best || 0, count) };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return { ...next, activeToday: true };
}
