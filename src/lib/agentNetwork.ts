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

function scanStorage(match: string[]): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || "";
      if (!match.some((m) => key.toLowerCase().includes(m))) continue;
      const value = localStorage.getItem(key) || "";
      if (value.trim()) out.push(`${key}: ${value.slice(0, 500)}`);
    }
  } catch {}
  return out;
}

export function tutorReportForParent(student = "Student"): string {
  const weak = scanStorage(["weak", "revision", "mission"]);
  const activity = scanStorage(["activity", "recap", "progress", "streak"]);
  const chat = scanStorage(["chat_tutor", "tutor_chat", "aether_chat_tutor"]);

  const lines = [
    `Weekly Tutor Report for ${student}`,
    `Date: ${new Date().toLocaleDateString()}`,
    "",
    weak.length ? `Weak / revision areas:\n${weak.join("\n")}` : "Weak areas: none saved yet. Student should ask more questions in Tutor Galaxy.",
    "",
    activity.length ? `Activity:\n${activity.join("\n")}` : "Activity: no activity record found yet.",
    "",
    chat.length ? "Recent Tutor chat is saved on this device." : "Recent Tutor chat: none found on this device.",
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
