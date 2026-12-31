// src/lib/makePpt.ts
export function isPpt(text: string) {
  return text.includes("[PPT]") && text.includes("[SLIDE]");
}

export function parsePpt(text: string) {
  const title = text.match(/\[PPT\]([\s\S]*?)\[\/PPT\]/)?.[1]?.trim() || "Presentation";
  const slides: { title: string; points: string[]; img: string }[] = [];
  const re = /\[SLIDE\]([\s\S]*?)\[\/SLIDE\]/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const parts = m[1].split("|").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) continue;
    const imgPart = parts.find((p) => /^IMG:/i.test(p));
    slides.push({
      title: parts[0],
      points: parts.slice(1).filter((p) => !/^IMG:/i.test(p)),
      img: imgPart ? imgPart.replace(/^IMG:/i, "").trim() : "",
    });
  }
  return { title, slides };
}

async function fetchImage(word: string): Promise<string | null> {
  if (!word) return null;
  try {
    const url = "https://image.pollinations.ai/prompt/" +
      encodeURIComponent("simple colorful illustration for kids school presentation: " + word) +
      "?width=800&height=600&nologo=true";
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadPpt(text: string) {
  const { title, slides } = parsePpt(text);
  const images = await Promise.all(slides.map((s) => fetchImage(s.img)));
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = title;

  slides.forEach((s, i) => {
    const slide = pptx.addSlide();
    slide.background = { color: "080B12" };
    slide.addShape("rect", { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: "7C3AED" } });
    const img = images[i];

    if (i === 0) {
      if (img) slide.addImage({ data: img, x: 8.6, y: 1.4, w: 4, h: 3 });
      slide.addText(s.title, { x: 0.7, y: 2.2, w: img ? 7.4 : 11.9, h: 1.4, fontSize: 44, bold: true, color: "FFFFFF", align: img ? "left" : "center" });
      if (s.points.length) {
        slide.addText(s.points.join("  •  "), { x: 0.7, y: 3.8, w: img ? 7.4 : 11.9, h: 1, fontSize: 20, color: "C4B5FD", align: img ? "left" : "center" });
      }
      slide.addText("Made with AetherPulse", { x: 0.7, y: 6.6, w: 11.9, h: 0.4, fontSize: 12, color: "64748B", align: "center" });
    } else {
      slide.addText(s.title, { x: 0.7, y: 0.55, w: 11.9, h: 0.9, fontSize: 34, bold: true, color: "FFFFFF" });
      slide.addShape("rect", { x: 0.75, y: 1.5, w: 1.2, h: 0.06, fill: { color: "7C3AED" } });
      if (img) slide.addImage({ data: img, x: 8.9, y: 2, w: 3.7, h: 2.8 });
      const bullets = s.points.map((p) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: true, paraSpaceAfter: 14 } }));
      slide.addText(bullets as any, { x: 0.9, y: 2, w: img ? 7.6 : 11.5, h: 4.5, fontSize: 22, color: "E2E8F0", lineSpacing: 34 });
      slide.addText(String(i + 1), { x: 12.4, y: 6.9, w: 0.6, h: 0.4, fontSize: 12, color: "64748B", align: "right" });
    }
  });

  await pptx.writeFile({ fileName: title.replace(/[^\w ]/g, "").trim() + ".pptx" });
}
