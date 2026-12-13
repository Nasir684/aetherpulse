import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const imageBase64 = String(body.imageBase64 || "");
    const fileName = String(body.fileName || "image");
    const mode = String(body.mode || "read");
    const fileText = String(body.fileText || "");

    // NEW: If client already extracted text (PDF / Word / Text), just return it
    if (fileText) {
      return NextResponse.json({ text: fileText.slice(0, 12000), ok: true });
    }

    if (!imageBase64) return NextResponse.json({ text: "", ok: false });

    const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "").trim();

    if (!apiKey) {
      return NextResponse.json({
        text: `[Image: ${fileName} - Image reading needs AI key. For now, please describe the image in text, or add AI_API_KEY in Vercel.]`,
        needClientOCR: true,
        ok: true,
      });
    }

    const prompt =
      mode === "summarize"
        ? "Summarize this image in 5 short bullet points. Be specific. If it's a diary / homework, list each homework task on a new line. Use plain text, simple dashes - for lists. You are helping Nishaal and kids like her. Be kind and clear."
        : mode === "extract"
        ? "Extract ALL text visible in this image exactly as written. No summary, no extra explanation, only extracted text. Keep line breaks. If it's a diary, extract each line. If handwriting is unclear, give best guess and mark with [?]."
        : "Read this image carefully. Describe what you see, read all text, numbers, signs, documents, diary entries. Be complete and accurate. If it's a school diary, list: Date, Subject, Homework for each subject. List each homework task on a new line starting with '- '. Use plain text, simple dashes - for lists. You are helping Nishaal and kids like her.";

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
                  },
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 2000 },
        }),
        signal: AbortSignal.timeout(40000),
      }
    );

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ text: `[Could not read image: ${t.slice(0, 200)}]`, ok: false });
    }

    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    return NextResponse.json({ text: text || "[Could not read image - try clearer photo]", ok: true });
  } catch (e: any) {
    return NextResponse.json({ text: `[Read failed: ${e?.message || "Unknown"}]`, ok: false });
  }
}
