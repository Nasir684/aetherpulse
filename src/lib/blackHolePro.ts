// Background detection. No button needed.
export function isBlackHole(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "black hole",
    "blackhole",
    "fact check",
    "check this claim",
    "is this true",
    "true or false",
    "viral news",
    "check this news",
    "truth check",
    "verify this",
  ];
  return keys.some((k) => t.includes(k));
}

export function blackHolePrompt(claim: string) {
  return `You are Black Hole Pro, an adult fact-checker. Check this claim strictly.

Claim: ${claim}

Answer in this exact format:
Verdict: True / False / Half True / Not Confirmed
Confidence: __%
## What is true
## What is false or misleading
## Evidence
## Context people are missing
## Final line to share

Rules: Direct tone. No political bias. If there is no solid evidence, say Not Confirmed. Do not invent sources, dates, or links.`;
}
