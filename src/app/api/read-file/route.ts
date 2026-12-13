import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageBase64, fileName, mode, fileText } = body;

    if (fileText) {
      return NextResponse.json({ text: fileText.slice(0, 12000), ok: true });
    }

    if (imageBase64) {
      if (process.env.OPENAI_API_KEY) {
        const visionRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{
              role: "user",
              content: [
                { type: "text", text: `Read this image carefully. It may be a school diary, homework, textbook page, or handwritten note. Extract ALL text exactly as written. Keep line breaks. If it is a diary, list each homework item on a new line starting with "- ". If handwriting is unclear, give your best guess and mark with [?]. Mode: ${mode || "read"}. If mode is summarize, also give a 3-line summary after the extracted text.` },
                { type: "image_url", image_url: { url: imageBase64 } }
              ]
            }],
            max_tokens: 3000,
          }),
        });
        const data = await visionRes.json();
        const extracted = data?.choices?.[0]?.message?.content || "";
        if (extracted) return NextResponse.json({ text: extracted, ok: true });
      }
      return NextResponse.json({ text: "", needClientOCR: true, ok: true });
    }

    return NextResponse.json({ text: "Unsupported file type", ok: false });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, ok: false }, { status: 500 });
  }
}
