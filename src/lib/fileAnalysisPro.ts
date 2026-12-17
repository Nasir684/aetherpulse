export function isFileAnalysis(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "file analysis",
    "analyze this file",
    "analyse this file",
    "analyze file",
    "analyse file",
    "summarize this pdf",
    "summarise this pdf",
    "pdf analysis",
    "document analysis",
    "explain this document",
    "read this file",
  ];
  return keys.some((k) => t.includes(k));
}

export function fileAnalysisPrompt(request: string, fileText: string) {
  return `You are Aether File Analysis.

User request: ${request}

File content:
${fileText.slice(0, 12000)}

Rules:
- Use only the file content above. Do not add outside facts
- If answer is not in file, say: Not found in file
- Output: Summary, Key Points, Important Numbers or Dates, Answer
- Quote short exact lines as evidence when needed`;
}
