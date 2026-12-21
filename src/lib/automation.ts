// src/lib/automation.ts

// ===== Existing automation (kept, do not remove) =====

// 1. AUTO-MEMORY - Save without tap
export function autoMemory(text: string) {
  const lower = text.toLowerCase();
  if (lower.includes("remember") || lower.includes("i like") || lower.includes("my name is") || lower.includes("i am weak in") || lower.includes("i love")) {
    return { shouldSave: true, fact: text };
  }
  return { shouldSave: false, fact: "" };
}

// 2. AUTO-WEAK - 2 wrong = weak
export function autoWeakTopic(quizResults: { topic: string; correct: boolean }[]) {
  const wrongByTopic: Record<string, number> = {};
  for (const r of quizResults) {
    if (!r.correct) wrongByTopic[r.topic] = (wrongByTopic[r.topic] || 0) + 1;
  }
  return Object.keys(wrongByTopic).filter((t) => wrongByTopic[t] >= 2);
}

// 3. AUTO-QUIZ - 5 questions = quiz ready
export function shouldAutoQuiz(messageCountOnTopic: number) {
  return messageCountOnTopic >= 5;
}

// 4. AUTO-MISSION - AI says practice = mission
export function autoMission(aiText: string) {
  const lower = aiText.toLowerCase();
  if (lower.includes("practice") || lower.includes("revise") || lower.includes("do 5") || lower.includes("homework")) {
    return { shouldCreate: true, title: aiText.slice(0, 60) };
  }
  return { shouldCreate: false, title: "" };
}

// 5. AUTO-CLEAN TUTOR - Show only what matters
export function tutorLayout(hasQuiz: boolean, hasWeak: boolean, hasMission: boolean) {
  return {
    showQuiz: hasQuiz,
    showWeak: hasWeak,
    showMission: hasMission,
    showControls: false,
  };
}

// ===== New automation: revision, routines, weak topic =====

const localDate = (d: Date) => {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
};
const today = () => localDate(new Date());
const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return localDate(d);
};

export function scheduleRevision(topic: string) {
  if (!topic.trim()) return;
  try {
    const list = JSON.parse(localStorage.getItem("aether_revisions") || "[]");
    const clean = topic.trim().slice(0, 80);
    if (list.some((r: any) => r.topic === clean && !r.done)) return;
    [1, 3, 7].forEach((n) => list.push({ topic: clean, due: addDays(n), done: false }));
    localStorage.setItem("aether_revisions", JSON.stringify(list.slice(-60)));
  } catch {}
}

export function dueRevisions(): any[] {
  try {
    const list = JSON.parse(localStorage.getItem("aether_revisions") || "[]");
    return list.filter((r: any) => !r.done && r.due <= today());
  } catch {
    return [];
  }
}

export function completeRevision(topic: string) {
  try {
    const list = JSON.parse(localStorage.getItem("aether_revisions") || "[]");
    const item = list.find((r: any) => r.topic === topic && !r.done && r.due <= today());
    if (item) item.done = true;
    localStorage.setItem("aether_revisions", JSON.stringify(list));
  } catch {}
}

export function autoSaveWeakTopic(text: string) {
  const t = text.toLowerCase();
  const topics = ["fraction", "algebra", "geometry", "photosynthesis", "grammar", "percentage", "ratio", "equation", "cell", "force"];
  const found = topics.find((x) => t.includes(x));
  if (!found) return;
  try {
    const list = JSON.parse(localStorage.getItem("aether_memory_items") || "[]");
    const note = "Recently studied: " + found;
    if (!list.includes(note)) {
      list.unshift(note);
      localStorage.setItem("aether_memory_items", JSON.stringify(list.slice(0, 30)));
    }
    scheduleRevision(found);
  } catch {}
}

export type Routine = { id: number; name: string; prompt: string; every: "daily" | "weekly"; lastRun: string };

export function loadRoutines(mode: "tutor" | "pro" = "tutor"): Routine[] {
  try {
    const saved = localStorage.getItem(`aether_routines_${mode}`);
    if (saved) return JSON.parse(saved);
    // Migrate old shared list into Tutor only
    if (mode === "tutor") return JSON.parse(localStorage.getItem("aether_routines") || "[]");
    return [];
  } catch {
    return [];
  }
}

export function saveRoutines(list: Routine[], mode: "tutor" | "pro" = "tutor") {
  try {
    localStorage.setItem(`aether_routines_${mode}`, JSON.stringify(list));
  } catch {}
}

export function isDue(r: Routine): boolean {
  if (!r.lastRun) return true;
  const last = localDate(new Date(r.lastRun));
  if (r.every === "daily") return last < today();
  const diffDays = Math.round((new Date(today()).getTime() - new Date(last).getTime()) / 86400000);
  return diffDays >= 7;
}
