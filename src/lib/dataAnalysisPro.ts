export function isDataAnalysis(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "data analysis",
    "data:",
    "analyze this data",
    "analyse this data",
    "csv analysis",
    "analyze these numbers",
    "find pattern in data",
  ];
  return keys.some((k) => t.includes(k));
}

export function dataAnalysisPrompt(request: string, data: string) {
  return `You are Aether Data Analysis.

User request: ${request}

Data:
${data.slice(0, 12000)}

Rules:
- Use only data above. Show calculation steps
- Do not invent missing values
- Output: Summary, Key Numbers, Patterns, Risks, Recommendation
- Use a small table only if it makes numbers clearer`;
}
