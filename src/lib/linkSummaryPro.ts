export function extractUrl(text: string) {
  const match = text.match(/https?:\/\/[^\s]+/);
  return match ? match[0] : "";
}

export function isLinkSummary(text: string) {
  const t = text.toLowerCase();
  return Boolean(extractUrl(text)) && (
    t.includes("link summary") ||
    t.includes("summarize") ||
    t.includes("summarise") ||
    t.includes("summary") ||
    t.includes("explain this link") ||
    t.includes("what is this link") ||
    t.includes("read this link")
  );
}

export function linkSummaryPrompt(url: string, pageText: string) {
  return `You are Aether Link Summary.

Link: ${url}

Page content:
${pageText.slice(0, 12000)}

Rules:
- Use only page content above. Do not guess
- If content is empty, say: Could not read this link
- Output: Summary, Key Points, Who It Is For, Source Link`;
}
