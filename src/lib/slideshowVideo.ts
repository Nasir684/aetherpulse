export type Slide = {
  title: string;
  text: string;
  image?: string;
};

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(/\s+/);
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
      if (yy > 620) break;
    } else {
      line = test;
    }
  }
  if (line && yy <= 620) ctx.fillText(line, x, yy);
}

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function makeSlideshowVideo(slides: Slide[], secondsPerSlide = 3): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  const stream = (canvas as any).captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  const done = new Promise<string>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      resolve(URL.createObjectURL(blob));
    };
  });

  recorder.start();

  for (const slide of slides) {
    const img = slide.image ? await loadImage(slide.image) : null;
    const start = Date.now();
    while (Date.now() - start < secondsPerSlide * 1000) {
      ctx.fillStyle = "#080b12";
      ctx.fillRect(0, 0, 1280, 720);

      if (img) ctx.drawImage(img, 640, 60, 560, 600);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 52px Arial";
      wrapText(ctx, slide.title, 60, 110, img ? 540 : 1160, 62);

      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "34px Arial";
      wrapText(ctx, slide.text, 60, 260, img ? 540 : 1160, 46);

      ctx.fillStyle = "#a78bfa";
      ctx.font = "bold 28px Arial";
      ctx.fillText("AetherPulse", 60, 675);

      await new Promise((r) => setTimeout(r, 100));
    }
  }

  recorder.stop();
  return done;
}

export function textToSlides(text: string, title = "Aether Lesson"): Slide[] {
  const clean = text.replace(/^(Aether|You):\s*/, "").replace(/\*\*/g, "").trim();
  const parts = clean.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const chunks = parts.length ? parts : [clean || "Ask Aether a question first."];
  return chunks.slice(0, 8).map((part, i) => ({
    title: i === 0 ? title : `Part ${i + 1}`,
    text: part.slice(0, 350),
  }));
}
