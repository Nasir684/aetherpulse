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

// Called from galaxy page after every tutor reply. No AI cost.
export function logChatSignals(rawMsg: string, reply: string) {
  const m = rawMsg.toLowerCase();
  const cleanTopic = rawMsg.slice(0, 80);

  if (/\b(address|phone number|my school is|i live in|alone at home|don'?t tell (my )?(parents|mama|baba)|keep.*secret)\b/.test(m)) {
    logActivity({ type: "safety", topic: "Safety flag", detail: "Child shared private info or asked for secrecy. Parent should talk gently. Detail not stored." });
    return;
  }
  if (/\b(superhero|fight|game|play with me|roleplay|i hate study|angry|bore|boring)\b/.test(m)) {
    logActivity({ type: "distraction", topic: "Distraction / feelings", detail: cleanTopic });
  }
  if (/\b(just tell me|only answer|exam in|teacher will punish|give answer)\b/.test(m)) {
    logActivity({ type: "pressure", topic: "Answer pressure", detail: cleanTopic });
  }
  if (/[0-9]\s*[+\-*/x=]/.test(m) || /\b(fraction|multiply|divide|carry|borrow|math|sum)\b/.test(m)) {
    logActivity({ type: "struggle", topic: "Math practice", detail: cleanTopic });
  }
  if (/\b(mujhe|samajh|nahi|kaise|kya hai|batao)\b/.test(m)) {
    logActivity({ type: "language", topic: "Roman Urdu preference", detail: "Child often writes Roman Urdu" });
  }
  if (/\b(condensation|evaporation|photosynthesis|fraction|gravity|water cycle)\b/.test(m)) {
    const topic = m.match(/\b(condensation|evaporation|photosynthesis|fraction|gravity|water cycle)\b/)?.[1];
    logActivity({ type: "topic", topic, detail: cleanTopic });
  }
}
