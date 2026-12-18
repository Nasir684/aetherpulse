export function isCanvasEdit(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "canvas edit",
    "canvas:",
    "edit this draft",
    "rewrite this",
    "improve this writing",
    "make this professional",
  ];
  return keys.some((k) => t.includes(k));
}

export function canvasEditPrompt(request: string, draft: string) {
  return `You are Aether Canvas Edit.

User request: ${request}

Draft:
${draft}

Rules:
- Keep original meaning. Do not add new facts
- Output: Edited Version, Changes Made
- Match tone user asked for. Default: clear and professional`;
}
