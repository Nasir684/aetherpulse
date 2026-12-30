// src/lib/makePpt.ts
export function isPpt(text: string) {
  return text.includes("[PPT]") && text.includes("[SLIDE]");
}

export function parsePpt(text: string) {
  const title = text.match(/\[PPT\]([\s\S]*?)\[\/PPT\]/)?.[1]?.trim() || "Presentation";
  const slides: { title: string; points: string[] }[] = [];
  const re = /\[SLIDE\]([\s\S]*?)\[\/SLIDE\]/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const parts = m[1].split("|").map((s) => s.trim()).filter(Boolean);
    if (parts.length) slides.push({ title: parts[0], points: parts.slice(1) });
  }
  return { title, slides };
}

export async function downloadPpt(text: string) {
  const { title, slides } = parsePpt(text);
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = title;

  slides.forEach((s, i) => {
    const slide = pptx.addSlide();
    slide.background = { color: "080B12" };
    slide.addShape("rect", { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: "7C3AED" } });

    if (i === 0) {
      slide.addText(s.title, { x: 0.7, y: 2.2, w: 11.9, h: 1.4, fontSize: 44, bold: true, color: "FFFFFF", align: "center" });
      if (s.points.length) {
        slide.addText(s.points.join("  •  "), { x: 0.7, y: 3.8, w: 11.9, h: 1, fontSize: 20, color: "C4B5FD", align: "center" });
      }
      slide.addText("Made with AetherPulse", { x: 0.7, y: 6.6, w: 11.9, h: 0.4, fontSize: 12, color: "64748B", align: "center" });
    } else {
      slide.addText(s.title, { x: 0.7, y: 0.55, w: 11.9, h: 0.9, fontSize: 34, bold: true, color: "FFFFFF" });
      slide.addShape("rect", { x: 0.75, y: 1.5, w: 1.2, h: 0.06, fill: { color: "7C3AED" } });
      const bullets = s.points.map((p) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: true, paraSpaceAfter: 14 } }));
      slide.addText(bullets as any, { x: 0.9, y: 2, w: 11.5, h: 4.5, fontSize: 22, color: "E2E8F0", lineSpacing: 34 });
      slide.addText(String(i + 1), { x: 12.4, y: 6.9, w: 0.6, h: 0.4, fontSize: 12, color: "64748B", align: "right" });
    }
  });

  await pptx.writeFile({ fileName: title.replace(/[^\w ]/g, "").trim() + ".pptx" });
}
