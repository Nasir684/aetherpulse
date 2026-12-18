export function isMemorySave(text: string) {
  const t = text.toLowerCase();
  return (
    t.startsWith("memory:") ||
    t.startsWith("remember ") ||
    t.includes("remember that ") ||
    t.includes("remember this")
  );
}

export function memoryText(text: string) {
  return text
    .replace(/memory:/i, "")
    .replace(/remember that/i, "")
    .replace(/remember this/i, "")
    .replace(/remember/i, "")
    .trim();
}

export function saveMemoryPro(text: string) {
  if (typeof window === "undefined") return;
  const old = JSON.parse(localStorage.getItem("aether_memory_pro") || "[]");
  old.push({ text: memoryText(text), date: Date.now() });
  localStorage.setItem("aether_memory_pro", JSON.stringify(old.slice(-50)));
}

export function loadMemoryPro() {
  if (typeof window === "undefined") return "";
  const items = JSON.parse(localStorage.getItem("aether_memory_pro") || "[]");
  return items.map((i: any) => `- ${i.text}`).join("\n");
}
