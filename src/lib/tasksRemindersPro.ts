export function isReminder(text: string) {
  const t = text.toLowerCase();
  return (
    t.startsWith("reminder:") ||
    t.startsWith("reminder ") ||
    t.includes("remind me") ||
    t.startsWith("task:")
  );
}

export function saveReminderPro(text: string) {
  if (typeof window === "undefined") return;
  const old = JSON.parse(localStorage.getItem("aether_tasks_pro") || "[]");
  old.push({ text, date: Date.now(), done: false });
  localStorage.setItem("aether_tasks_pro", JSON.stringify(old.slice(-100)));
}

export function loadRemindersPro() {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem("aether_tasks_pro") || "[]");
}
