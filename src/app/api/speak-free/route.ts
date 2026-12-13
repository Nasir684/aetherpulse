export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const text = url.searchParams.get("text") || "";
    const lang = url.searchParams.get("lang") || "en";
    if (!text.trim()) return new Response("No text", { status: 400 });
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text.slice(0, 180))}&tl=${lang}&client=tw-ob`;
    const res = await fetch(ttsUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36",
        "Referer": "https://translate.google.com/",
      },
    });
    if (!res.ok) return new Response("TTS failed", { status: 500 });
    const buffer = await res.arrayBuffer();
    return new Response(buffer, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new Response(e.message, { status: 500 });
  }
}
