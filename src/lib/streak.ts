// src/lib/streak.ts
function localDate(d: Date) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}

function activityDays(): Record<string, any> {
  try {
    const data = JSON.parse(localStorage.getItem("aether_activity") || "{}");
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export function getStreak(): { count: number; best: number; activeToday: boolean } {
  const data = activityDays();
  const today = localDate(new Date());

  let count = 0;
  const d = new Date();
  if (!data[localDate(d)]) d.setDate(d.getDate() - 1);
  while (data[localDate(d)]) {
    count++;
    d.setDate(d.getDate() - 1);
  }

  const days = Object.keys(data).sort();
  let best = 0;
  let run = 0;
  let prev = "";
  for (const day of days) {
    if (prev) {
      const diff = Math.round(
        (new Date(day + "T00:00:00").getTime() - new Date(prev + "T00:00:00").getTime()) / 86400000
      );
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = day;
  }

  return { count, best, activeToday: !!data[today] };
}

export function touchStreak() {
  return getStreak();
}
