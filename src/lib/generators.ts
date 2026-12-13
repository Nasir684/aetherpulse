export type GenFormat = "ppt" | "xlsx" | "csv" | "pdf" | "docx" | "chart" | "essay" | "image";

export function detectFormat(text: string): GenFormat | null {
  const t = text.toLowerCase();
  if (t.includes("ppt") || t.includes("slide") || t.includes("presentation")) return "ppt";
  if (t.includes("photo") || t.includes("image") || t.includes("picture") || t.includes("draw") || t.includes("tasveer")) return "image";
  if (t.includes("excel") || t.includes("xlsx") || t.includes("spreadsheet") || t.includes("sheet")) return "xlsx";
  if (t.includes("csv")) return "csv";
  if (t.includes("chart") || t.includes("graph")) return "chart";
  if (t.includes("pdf")) return "pdf";
  if (t.includes("essay") || t.includes("mazmoon") || t.includes("article")) return "essay";
  if (t.includes("word") || t.includes("docx") || t.includes("document") || t.includes("letter") || t.includes("application")) return "docx";
  return null;
}

function cleanText(txt: string) {
  return txt.replace(/\*\*/g, "").replace(/##/g, "").replace(/IMAGE PROMPT:\s*/i, "").trim();
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function makePPT(title: string, content: string) {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  const clean = cleanText(content);
  const sections = clean.split(/^#\s/m).filter(s => s.trim());
  if (sections.length === 0) sections.push(title + "\n" + clean);

  // Title slide
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "080b12" };
  titleSlide.addText(title, { x: 0.5, y: 2.2, w: 9, h: 1, fontSize: 32, bold: true, color: "FFFFFF", align: "center" });
  titleSlide.addText("Made with AetherPulse", { x: 0.5, y: 3.5, w: 9, h: 0.5, fontSize: 14, color: "A78BFA", align: "center" });

  sections.slice(0, 8).forEach((sec) => {
    const lines = sec.split("\n").filter(l => l.trim());
    const slideTitle = lines[0]?.slice(0, 60) || title;
    const bullets = lines.slice(1).filter(l => l.trim()).slice(0, 6).map(l => ({ text: l.replace(/^[-•*]\s*/, "").slice(0, 120), options: { bullet: true } }));
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    slide.addText(slideTitle, { x: 0.5, y: 0.3, w: 9, h: 0.8, fontSize: 24, bold: true, color: "080b12" });
    if (bullets.length > 0) {
      slide.addText(bullets as any, { x: 0.5, y: 1.3, w: 9, h: 4.5, fontSize: 16, color: "333333" });
    } else {
      slide.addText(sec.slice(0, 500), { x: 0.5, y: 1.3, w: 9, h: 4.5, fontSize: 16, color: "333333" });
    }
  });

  // FIXED: Force correct PowerPoint MIME type so Android opens in PowerPoint, not as ZIP
  const blob = await pptx.write({ outputType: "blob" }) as Blob;
  const fixedBlob = new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
  downloadBlob(fixedBlob, `${title.slice(0, 30)}.pptx`);
}

export function makeCSV(title: string, content: string) {
  const clean = cleanText(content);
  let csv = clean;
  if (clean.includes("|")) {
    csv = clean.split("\n").map(line => line.split("|").map(c => c.trim().replace(/,/g, " ")).join(",")).join("\n");
  }
  if (/:\s*\d+/.test(clean) && !clean.includes(",")) {
    const lines = clean.split("\n").filter(l => l.includes(":"));
    if (lines.length > 0) {
      csv = "Label,Value\n" + lines.map(l => {
        const parts = l.split(":");
        return `${parts[0].trim()},${parts[1]?.trim() || ""}`;
      }).join("\n");
    }
  }
  const blob = new Blob([csv], { type: "text/csv" });
  downloadBlob(blob, `${title.slice(0, 30)}.csv`);
}

export function makeExcel(title: string, content: string) {
  import("xlsx").then((XLSX) => {
    const clean = cleanText(content);
    const rows = clean.split("\n").filter(l => l.trim()).map(line => {
      if (line.includes("|")) return line.split("|").map(c => c.trim());
      if (line.includes(",")) return line.split(",").map(c => c.trim());
      if (line.includes(":")) return line.split(":").map(c => c.trim());
      return [line.trim()];
    });
    const ws = XLSX.utils.aoa_to_sheet(rows.length ? rows : [[title]]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${title.slice(0, 30)}.xlsx`);
  });
}

export function makePDF(title: string, content: string) {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();
    const clean = cleanText(content);
    doc.setFontSize(20);
    doc.text(title.slice(0, 60), 10, 15);
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(clean.slice(0, 8000), 190);
    doc.text(lines, 10, 25);
    doc.save(`${title.slice(0, 30)}.pdf`);
  });
}

export async function makeDocx(title: string, content: string) {
  const { Document, Packer, Paragraph, HeadingLevel } = await import("docx");
  const clean = cleanText(content);
  const paragraphs = clean.split("\n").filter(l => l.trim()).map(line => {
    if (line.startsWith("# ")) return new Paragraph({ text: line.replace("# ", ""), heading: HeadingLevel.HEADING_1 });
    if (line.startsWith("## ")) return new Paragraph({ text: line.replace("## ", ""), heading: HeadingLevel.HEADING_2 });
    return new Paragraph({ text: line });
  });
  const doc = new Document({
    sections: [{ children: [new Paragraph({ text: title, heading: HeadingLevel.TITLE }), ...paragraphs] }],
  });
  const blob = await Packer.toBlob(doc);
  const fixedBlob = new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  downloadBlob(fixedBlob, `${title.slice(0, 30)}.docx`);
}
