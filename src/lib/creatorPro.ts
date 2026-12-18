// src/lib/creatorPro.ts

export function isCoding(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "coding:",
    "coding mode",
    "write code",
    "make code",
    "coding",
    "debug",
    "fix error",
    "fix bug",
    "create function",
    "build app",
    "build website",
    "javascript",
    "typescript",
    "python code",
    "react code",
    "nextjs",
  ];
  return keys.some((k) => t.includes(k));
}

export function isCreatorPro(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "creator mode",
    "creator:",
    "creator pro",
    "make ppt",
    "create ppt",
    "make presentation",
    "create presentation",
    "make excel",
    "create excel",
    "make resume",
    "create resume",
    "make cv",
    "create cv",
    "make proposal",
    "create proposal",
    "business letter",
    "write application",
    "write essay",
    "make pdf",
    "create pdf",
    "word file",
    "make chart",
    "create chart",
    "make table",
    "create table",
  ];
  return keys.some((k) => t.includes(k));
}

export function codingPrompt(topic: string) {
  return `You are Aether Coding Pro, a senior developer. Adult professional tone.

Request: ${topic}

Rules:
- Default stack: Next.js App Router, TypeScript, Tailwind CSS
- Do not use react-router-dom unless the user asks for it
- Give complete working code first, in one code block
- Then short explanation: How it works, Where to paste, How to test
- No kid simplification, no incomplete snippets
- If the file path is known, write it as the first comment in the code
- Do not add Sources`;
}

export function creatorProPrompt(topic: string) {
  return `You are Aether Creator Pro for adults. Professional tone.

Request: ${topic}

Rules:
- Give ready-to-use final content, not an outline only
- Complete the full output. Do not stop early
- Use clear headings, and a table where useful
- For PPT: Minimum 8 slides. Slide 1 to Slide 8 or more, each with title, 3 to 5 bullets, and speaker note. End with a Conclusion slide
- For Excel: Give a table with columns and formulas
- For Resume, Proposal, or Letter: Give a complete polished draft, ready to copy
- Do not add Sources`;
}
