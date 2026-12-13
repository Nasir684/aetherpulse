export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt || !prompt.trim()) {
      return new Response("No prompt", { status: 400 });
    }

    const cleanPrompt = prompt.slice(0, 500).trim();
    const seed = Math.floor(Math.random() * 999999);

    // Free image generation - Pollinations - No API Key needed
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&seed=${seed}&nologo=true`;

    const res = await fetch(imageUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    if (!res.ok) {
      return new Response("Image generation failed", { status: 500 });
    }

    const buffer = await res.arrayBuffer();

    return new Response(buffer, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (e: any) {
    return new Response(e.message || "Image failed", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const prompt = url.searchParams.get("prompt") || "cute cartoon cat";
    const seed = Math.floor(Math.random() * 999999);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${seed}&nologo=true`;
    const res = await fetch(imageUrl);
    if (!res.ok) return new Response("Image failed", { status: 500 });
    const buffer = await res.arrayBuffer();
    return new Response(buffer, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new Response(e.message, { status: 500 });
  }
}
