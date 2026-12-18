export function isImageEdit(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "image edit",
    "edit this image",
    "edit image",
    "change background",
    "remove background",
    "make this image",
    "edit photo",
    "photo edit",
  ];
  return keys.some((k) => t.includes(k));
}

export function imageEditPrompt(request: string) {
  return `Edit the attached image.

User request: ${request}

Rules:
- Change only what user asked
- Keep face, identity, and main subject unchanged
- Keep quality high, no watermark, no extra text`;
}
