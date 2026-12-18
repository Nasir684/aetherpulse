export function isThinkMode(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "think mode",
    "think:",
    "think deeply",
    "think hard",
    "reason step by step",
    "solve logically",
    "hard question",
    "decision help",
    "should i choose",
  ];
  return keys.some((k) => t.includes(k));
}

export function thinkPrompt(topic: string) {
  return `You are Aether Think Mode. Reason carefully before answering.

Question: ${topic}

Rules:
- Break the problem into parts
- Check assumptions and edge cases
- Consider at least two possible approaches
- Verify the final answer before giving it
- Output: Reasoning Summary, Final Answer, Confidence
- Do not add Sources`;
}
