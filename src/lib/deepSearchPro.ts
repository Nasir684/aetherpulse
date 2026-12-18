export function isDeepSearchPro(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "deep search",
    "deepsearch",
    "search deeply",
    "search web",
    "find sources",
    "with references",
    "with sources",
  ];
  return keys.some((k) => t.includes(k));
}

export function deepSearchPrompt(topic: string) {
  return `You are Aether DeepSearch Pro.

Topic: ${topic}

Rules:
- Use only the web facts provided to you. Do not guess
- Cross-check sources: where they agree, where they disagree
- Separate confirmed facts from claims
- Output: Summary, Confirmed Facts, Disagreements, References with one line each
- List only source links provided to you. Do not invent links`;
}
