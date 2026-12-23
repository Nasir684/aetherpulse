export function isImageCreate(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "image create", "create image", "generate image", "make image",
    "create a photo", "create photo", "make a photo", "make photo",
    "generate photo", "create a picture", "make a picture", "draw ",
    "create poster", "make poster", "create thumbnail", "make thumbnail",
    "create logo", "make logo", "tasveer banao", "photo banao",
    "image banao", "drawing banao",
  ];
  return keys.some((k) => t.includes(k));
}

export function imagePrompt(text: string) {
  return text
    .replace(/image create:|create an? (image|photo|picture|poster|thumbnail|logo)|generate (image|photo)|make an? (image|photo|picture|poster|thumbnail|logo)|draw|tasveer banao|photo banao|image banao|drawing banao/gi, "")
    .replace(/^[:\s]+/, "")
    .trim() || text;
}

export async function createImage(text: string) {
  const prompt = imagePrompt(text);
  return `/api/image?prompt=${encodeURIComponent(prompt)}&t=${Date.now()}`;
}
