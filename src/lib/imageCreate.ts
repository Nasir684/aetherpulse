export function isImageCreate(text: string) {
  const t = text.toLowerCase();
  const keys = ["create image", "generate image", "make image", "make a photo", "draw ", "create poster", "make poster", "create thumbnail", "make thumbnail", "create logo", "make logo", "edit photo", "edit image", "change background", "remove background"];
  return keys.some((k) => t.includes(k));
}

export function imagePrompt(text: string) {
  return text
    .replace(/create image|generate image|make image|make a photo|create poster|make poster|create thumbnail|make thumbnail|create logo|make logo/gi, "")
    .trim() || text;
}

export async function createImage(text: string) {
  const prompt = imagePrompt(text);
  const res = await fetch("/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  return data.url || data.image || data.text || data.error || "Image not created.";
}
