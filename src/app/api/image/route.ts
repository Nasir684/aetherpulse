export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt || !prompt.trim()) return new Response("No prompt", { status: 400 });
    // FIX T12: Force no-text, strip any text-request words that cause garbled letters
    let cleanPrompt = prompt.slice(0, 500).trim()
      .replace(/with text|with words|with letters|write .*|text .*|certificate|book page|poster with text/gi, "")
      .trim();
    if (!cleanPrompt) cleanPrompt = "cute cartoon cat in garden";
    // FIX: Always append no-text + style - Pollinations ignores text, so we must force visual-only
    cleanPrompt = `${cleanPrompt}, cute, colorful, clear illustration, for kids, no text, no words, no letters, no watermark`;
    const seed = Math.floor(Math.random() * 999999);
    // FIX: enhance=false + safe=true + nologo=true - enhance=false stops Pollinations from adding text/watermark
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true&enhance=false&safe=true`;
    const res = await fetch(imageUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) {
      // FIX: Fallback to turbo model if flux fails
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&model=turbo&nologo=true&enhance=false&safe=true`;
      const res2 = await fetch(fallbackUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res2.ok) return new Response("Image generation failed", { status: 500 });
      const buffer2 = await res2.arrayBuffer();
      return new Response(buffer2, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
    }
    const buffer = await res.arrayBuffer();
    return new Response(buffer, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
  } catch (e: any) {
    return new Response(e.message || "Image failed", { status: 500 });
  }
}
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    let prompt = url.searchParams.get("prompt") || "cute cartoon cat in garden";
    prompt = prompt.replace(/with text|with words|with letters|write .*|text .*|certificate|book page/gi, "").trim();
    if (!prompt) prompt = "cute cartoon cat in garden";
    prompt = `${prompt}, cute, colorful, clear illustration, for kids, no text, no words, no letters, no watermark`;
    const seed = Math.floor(Math.random() * 999999);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true&enhance=false&safe=true`;
    const res = await fetch(imageUrl);
    if (!res.ok) return new Response("Image failed", { status: 500 });
    const buffer = await res.arrayBuffer();
    return new Response(buffer, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
  } catch (e: any) {
    return new Response(e.message, { status: 500 });
  }
}
