export type AgentMessage = {
  id: string;
  from: "parent" | "tutor";
  to: "parent" | "tutor";
  text: string;
  time: number;
  read: boolean;
};

const KEY = "aether_agent_messages";

export function loadAgentMessages(): AgentMessage[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveAgentMessages(list: AgentMessage[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  } catch {}
}

export function sendAgentMessage(from: "parent" | "tutor", text: string): AgentMessage {
  const msg: AgentMessage = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    from,
    to: from === "parent" ? "tutor" : "parent",
    text: text.trim(),
    time: Date.now(),
    read: false,
  };
  saveAgentMessages([msg, ...loadAgentMessages()]);
  return msg;
}

function cleanTopic(topic: string): string {
  return topic
    .replace(/^is this true:\s*/i, "")
    .replace(/\.\.\.$/, "")
    .trim()
    .slice(0, 70);
}

function collectWeakTopics(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (topic: string) => {
    const clean = cleanTopic(String(topic || ""));
    if (!clean || /^(thanks|who is|hi|hello)$/i.test(clean)) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || "";
      const lower = key.toLowerCase();
      if (!lower.includes("weak") && lower !== "aether_revisions") continue;
      try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(data)) continue;
        for (const item of data) {
          if (!item || item.mastered || item.done) continue;
          if (lower === "aether_revisions") {
            const due = String(item.due || "");
            const today = new Date().toISOString().slice(0, 10);
            if (due && due > today) continue;
          }
          add(item.topic);
        }
      } catch {}
    }
  } catch {}
  return out.slice(0, 6);
}

function collectActivity(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || "";
      if (!key.toLowerCase().includes("activity")) continue;
      try {
        const data = JSON.parse(localStorage.getItem(key) || "null");
        if (Array.isArray(data)) {
          for (const a of data.slice(0, 5)) {
            if (!a?.type) continue;
            const score = typeof a.score === "number" && a.total ? ` ${a.score}/${a.total}` : "";
            const line = `${a.type}${a.topic ? ": " + a.topic : ""}${score}`;
            if (!seen.has(line)) { seen.add(line); out.push(line); }
          }
        } else if (data && typeof data === "object") {
          const days = Object.keys(data).sort().slice(-7);
          const total = days.reduce((s, d) => s + (Number(data[d]) || 0), 0);
          if (total > 0) out.push(`Active ${days.length} days, ${total} actions this week`);
        }
      } catch {}
    }
  } catch {}
  return out.slice(0, 6);
}

export function tutorReportForParent(student = "Student"): string {
  const weak = collectWeakTopics();
  const activity = collectActivity();
  const lines = [
    `Weekly Tutor Report for ${student}`,
    `Date: ${new Date().toLocaleDateString("en-PK")}`,
    "",
    "Weak / revision areas:",
    ...(weak.length ? weak.map((t) => `- ${t}`) : ["- None saved yet. Ask more questions in Tutor Galaxy."]),
    "",
    "Activity:",
    ...(activity.length ? activity.map((t) => `- ${t}`) : ["- No activity record found yet."]),
    "",
    "Parent action: ask student to revise 1 weak topic today for 10 minutes, then do Daily Mission.",
  ];
  return lines.join("\n");
}

export function parentAskTutor(question: string, student = "Student"): AgentMessage[] {
  const ask = sendAgentMessage("parent", question || "How is my child doing this week?");
  const reply = sendAgentMessage("tutor", tutorReportForParent(student));
  return [reply, ask];
}

export function markAgentRead(to: "parent" | "tutor") {
  saveAgentMessages(loadAgentMessages().map((m) => (m.to === to ? { ...m, read: true } : m)));
}
