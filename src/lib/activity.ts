// src/lib/activity.ts
export type ActivityItem = {
  type: string;
  topic?: string;
  score?: number;
  total?: number;
  detail?: string;
  date: string;
};

const KEY = "tutor-activity-v1";

export function logActivity(item: Omit<ActivityItem, "date">) {
  try {
    const old: ActivityItem[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    const next = [{ ...item, date: new Date().toISOString() }, ...old].slice(0, 200);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

export function getActivity(days = 7): ActivityItem[] {
  try {
    const all: ActivityItem[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return all.filter((a) => new Date(a.date).getTime() >= cutoff);
  } catch {
    return [];
  }
}
