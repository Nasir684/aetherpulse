import { NextResponse } from "next/server";
export async function POST(req: Request) {
  const { imageBase64, fileName, mode } = await req.json();
  const apiKey = process.env.OPENAI_API_KEY;
  if (!imageBase64) return NextResponse.json({ text: "" });
  if (!apiKey) return NextResponse.json({ text: `[Image: ${fileName} - Image reading needs AI key. For now, describe the image in text.]` });
  const prompt = mode === "summarize"
    ? "Summarize this image/file in 5 short bullet points. Be specific."
    : mode === "extract"
    ? "Extract ALL text visible in this image exactly as written. No summary, only extracted text."
    : "Read this image carefully. Describe what you see, read all text, numbers, signs, documents. Be complete and accurate.";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageBase64 } }
      ]}],
      max_tokens: 1000,
    }),
  });
  const data = await res.json();
  return NextResponse.json({ text: data.choices?.[0]?.message?.content || "Could not read image." });
}
