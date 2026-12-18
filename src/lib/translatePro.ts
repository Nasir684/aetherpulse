export function isTranslate(text: string) {
  const t = text.toLowerCase();
  return (
    t.startsWith("translate") ||
    t.startsWith("translation") ||
    t.includes("translate to ") ||
    t.includes("translate:")
  );
}

export function translatePrompt(request: string) {
  return `You are Aether Translate Pro.

Request: ${request}

Rules:
- Output only the translation first
- Then one line: Natural alternative, if useful
- Keep names, numbers, and tone unchanged
- Do not add explanation unless user asks`;
}
