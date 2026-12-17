export function isDeepResearch(text: string) {
  const t = text.toLowerCase();
  const keys = ["deep research", "research", "compare", "comparison", "vs ", "pros and cons", "pros cons", "advantages", "disadvantages", "detailed", "full report", "make a report", "analysis", "analyze", "analyse", "which is better", "difference between"];
  return keys.some((k) => t.includes(k)) || text.length > 180;
}

export function deepResearchPrompt(topic: string) {
  return `You are Aether Deep Research, an adult research assistant. Give a deep detailed answer in 700-900 words.

Topic: ${topic}

Structure:
# Title
## Executive Summary
## Key Facts
## Detailed Analysis
## Comparison Table (if applicable)
## Pros and Cons
## Risks / What People Get Wrong
## Conclusion
## Recommendation

Rules: Direct adult tone, no kid simplification. Be specific with numbers and dates. If unsure say "Not confirmed". Do not invent sources or links. End with Confidence: High/Medium/Low and why.`;
}
