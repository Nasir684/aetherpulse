export type LinkKind = "drive" | "notion" | "github" | "web";

export function detectLinkKind(url: string): LinkKind {
  const u = url.toLowerCase();
  if (u.includes("drive.google.com") || u.includes("docs.google.com")) return "drive";
  if (u.includes("notion.so") || u.includes("notion.site")) return "notion";
  if (u.includes("github.com")) return "github";
  return "web";
}

export function extractUrl(text: string): string {
  return text.match(/https?:\/\/[^\s]+/i)?.[0] || "";
}

export function driveFileId(url: string): string {
  return (
    url.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1] ||
    ""
  );
}

export function driveDirectLinks(url: string): { view: string; download: string; preview: string } {
  const id = driveFileId(url);
  if (!id) return { view: url, download: url, preview: url };
  return {
    view: `https://drive.google.com/file/d/${id}/view`,
    download: `https://drive.google.com/uc?export=download&id=${id}`,
    preview: `https://drive.google.com/file/d/${id}/preview`,
  };
}

export function publicLinkPrompt(url: string, question: string): string {
  const kind = detectLinkKind(url);
  const extra =
    kind === "drive"
      ? `This is a Google Drive/Docs public link. Direct download: ${driveDirectLinks(url).download}. If content cannot be fetched, tell user to set sharing to Anyone with link, or upload file/photo here.`
      : kind === "notion"
        ? "This is a Notion public page. If content cannot be fetched, tell user to publish page to web, or paste text here."
        : "Summarize this link.";

  return [
    `Link type: ${kind}`,
    `URL: ${url}`,
    `Question: ${question || "Summarize this in simple words, give key points and action items."}`,
    extra,
  ].join("\n");
}

export function isPublicLinkRequest(text: string): boolean {
  const url = extractUrl(text);
  return Boolean(url && ["drive", "notion"].includes(detectLinkKind(url)));
}
