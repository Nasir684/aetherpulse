export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    let text = url.searchParams.get("text") || "";
    let lang = url.searchParams.get("lang") || "en";
    if (!text.trim()) return new Response("No text", { status: 400 });

    // FIX T13: Normalize lang - Frontend sends "ur" / "en", Mic sends "ur-PK" / "en-US"
    // Google TTS needs "ur" for Urdu, "en" for English
    if (lang === "ur-PK" || lang === "ur_PK" || lang === "urdu") lang = "ur";
    if (lang === "en-US" || lang === "en_US" || lang === "english") lang = "en";
    // FIX: Auto-detect Urdu script even if frontend sent "en" by mistake
    // If text has Arabic/Urdu chars, force Urdu voice
    if (/[\u0600-\u06FF]/.test(text)) lang = "ur";
    if (lang !== "ur" && lang !== "en") lang = "en";

    // FIX T14: Clean text for TTS - Remove markdown, URLs, symbols that cause robotic voice
    text = text
      .replace(/\*\*/g, "")
      .replace(/##+/g, "")
      .replace(/[`*_~]/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);

    if (!text) return new Response("No text", { status: 400 });

    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`;
    const res = await fetch(ttsUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36",
        "Referer": "https://translate.google.com/",
      },
    });
    if (!res.ok) return new Response("TTS failed", { status: 500 });
    const buffer = await res.arrayBuffer();
    return new Response(buffer, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (e: any) {
    return new Response(e.message, { status: 500 });
  }
}
