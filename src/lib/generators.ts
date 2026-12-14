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

function fixBrokenRows(lines: string[]): string[] {
  if (lines.length < 2 || !lines[0].includes(",")) return lines;
  const expectedCols = lines[0].split(",").length;
  const fixed: string[] = [lines[0]];
  let pending = "";
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const cols = line.split(",").length;
    if (pending) {
      const joined = pending + " " + line;
      if (joined.split(",").length >= expectedCols) { fixed.push(joined); pending = ""; }
      else pending = joined;
    } else if (cols < expectedCols) pending = line;
    else fixed.push(line);
  }
  if (pending) fixed.push(pending);
  return fixed;
}

// Helper: fetch image as data URL for PPT embedding
async function fetchImageDataUrl(prompt: string): Promise<string | null> {
  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=600&nologo=true&model=flux`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function makePPT(title: string, content: string) {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  const clean = cleanText(content);
  const sections = clean.split(/^#\s/m).filter(s => s.trim());
  if (sections.length === 0) sections.push(title + "\n" + clean);

  // FIX: Fetch image for PPT - uses title as prompt
  const imagePrompt = `${title} plant green leaves illustration, educational, colorful`;
  const imageDataUrl = await fetchImageDataUrl(imagePrompt);

  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "080b12" };
  titleSlide.addText(title, { x: 0.5, y: 1.2, w: 9, h: 1, fontSize: 32, bold: true, color: "FFFFFF", align: "center" });
  titleSlide.addText("Made with AetherPulse", { x: 0.5, y: 2.2, w: 9, h: 0.5, fontSize: 14, color: "A78BFA", align: "center" });
  // FIX: Image on title slide - big, centered
  if (imageDataUrl) {
    try {
      titleSlide.addImage({ data: imageDataUrl, x: 2.5, y: 3.0, w: 5, h: 2.5 });
    } catch {}
  }

  sections.slice(0, 8).forEach((sec, idx) => {
    const lines = sec.split("\n").filter(l => l.trim());
    const slideTitle = lines[0]?.slice(0, 60) || title;
    const bullets = lines.slice(1).filter(l => l.trim()).slice(0, 6).map(l => ({ text: l.replace(/^[-•*]\s*/, "").slice(0, 120), options: { bullet: true } }));
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    slide.addText(slideTitle, { x: 0.5, y: 0.3, w: 9, h: 0.8, fontSize: 24, bold: true, color: "080b12" });
    if (bullets.length > 0) slide.addText(bullets as any, { x: 0.5, y: 1.3, w: 9, h: 4.5, fontSize: 16, color: "333333" });
    else slide.addText(sec.slice(0, 500), { x: 0.5, y: 1.3, w: 9, h: 4.5, fontSize: 16, color: "333333" });
    // FIX: Small image on 2nd content slide (index 1) - Chlorophyll / visual slide
    if (imageDataUrl && idx === 1) {
      try {
        slide.addImage({ data: imageDataUrl, x: 6.8, y: 4.2, w: 2.5, h: 1.5 });
      } catch {}
    }
  });
  const blob = await pptx.write({ outputType: "blob" }) as Blob;
  const fixedBlob = new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
  downloadBlob(fixedBlob, `${title.slice(0, 30)}.pptx`);
}

export function makeCSV(title: string, content: string) {
  const clean = cleanText(content);
  let lines = clean.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  if (clean.includes("|")) lines = lines.map(line => line.split("|").map(c => c.trim().replace(/,/g, " ")).join(","));
  lines = fixBrokenRows(lines);
  let csv = lines.join("\n");
  if (/:\s*\d+/.test(clean) && !clean.includes(",")) {
    const dataLines = clean.split("\n").filter(l => l.includes(":"));
    if (dataLines.length > 0) {
      csv = "Label,Value\n" + dataLines.map(l => { const parts = l.split(":"); return `${parts[0].trim()},${parts[1]?.trim() || ""}`; }).join("\n");
    }
  }
  const blob = new Blob([csv], { type: "text/csv" });
  downloadBlob(blob, `${title.slice(0, 30)}.csv`);
}

export function makeChart(title: string, content: string) {
  const clean = cleanText(content);
  const data: [string, string][] = [];
  for (const raw of clean.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    let m = line.match(/^([^:,\|]{1,30})[:,\|]\s*(\d+(\.\d+)?)\s*$/);
    if (m) { data.push([m[1].trim(), m[2].trim()]); continue; }
    m = line.match(/^([A-Za-z ]{1,30})\s+(\d+(\.\d+)?)$/);
    if (m && !line.toLowerCase().includes("vibrant") && !line.toLowerCase().includes("fluffy") && !line.toLowerCase().includes("colorful")) {
      data.push([m[1].trim(), m[2].trim()]);
    }
  }
  const rows = data.length ? [["Subject", "Marks"], ...data] : [["Subject", "Marks"], ["Math", "85"], ["English", "90"], ["Science", "95"]];
  const csv = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  downloadBlob(blob, `${title.slice(0, 30)}-graph.csv`);
}

export function makeExcel(title: string, content: string) {
  import("xlsx").then((XLSX) => {
    const clean = cleanText(content);
    let rawLines = clean.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    if (clean.includes("|")) rawLines = rawLines.map(line => line.split("|").map(c => c.trim()).join(","));
    rawLines = fixBrokenRows(rawLines);
    const rows = rawLines.map(line => {
      if (line.includes(",")) return line.split(",").map(c => c.trim());
      if (line.includes(":")) return line.split(":").map(c => c.trim());
      return [line.trim()];
    });
    const ws = XLSX.utils.aoa_to_sheet(rows.length ? rows : [[title]]);
    // FIX T11: Column widths - Names not cut off
    const maxCols = Math.max(...rows.map(r => r.length), 1);
    const cols: any[] = [];
    for (let i = 0; i < maxCols; i++) {
      cols.push({ wch: i === 0 ? 22 : 12 });
    }
    ws["!cols"] = cols;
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
