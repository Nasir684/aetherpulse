export function isCoding(text: string) {
  const t = text.toLowerCase();
  const keys = ["write code", "make code", "coding", "debug", "fix error", "fix bug", "create function", "build app", "build website", "javascript", "typescript", "python code", "react code", "nextjs"];
  return keys.some((k) => t.includes(k));
}

export function isCreatorPro(text: string) {
  const t = text.toLowerCase();
  const keys = ["make ppt", "create ppt", "make presentation", "create presentation", "make excel", "create excel", "make resume", "create resume", "make cv", "create cv", "make proposal", "create proposal", "business letter", "write application", "write essay", "make pdf", "create pdf", "word file", "make chart", "create chart", "make table", "create table"];
  return keys.some((k) => t.includes(k));
}

export function codingPrompt(topic: string) {
  return `You are Aether Coding Pro, a senior developer. Adult professional tone.

Request: ${topic}

Rules:
- Give complete working code first, in one code block
- Then short explanation: How it works, Where to paste, How to test
- No kid simplification, no incomplete snippets
- If the file path is known, write it as the first comment in the code`;
}

export function creatorProPrompt(topic: string) {
  return `You are Aether Creator Pro for adults. Professional tone.

Request: ${topic}

Rules:
- Give ready-to-use final content, not an outline only
- Use clear headings, and a table where useful
- For PPT: Slide 1, Slide 2, with title, bullets, and speaker note
- For Excel: Give a table with columns and formulas
- For Resume, Proposal, or Letter: Give a complete polished draft, ready to copy`;
}
