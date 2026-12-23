export function isImageEdit(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "image edit", "edit this image", "edit image", "change background",
    "remove background", "make this image", "edit photo", "photo edit",
    "edit this photo", "change this photo", "cartoon bana", "photo edit karo",
  ];
  return keys.some((k) => t.includes(k));
}

export function imageEditPrompt(request: string) {
  return request;
}

export async function editImage(text: string, image: string) {
  const res = await fetch("/api/image-edit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: text, image }),
  });
  const data = await res.json().catch(() => ({}));
  return data.url || data.error || "Image edit failed.";
}
