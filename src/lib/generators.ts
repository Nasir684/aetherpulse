// Creator Engine - Turns AI text into real files
import PptxGenJS from "pptxgenjs";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";

export type GenFormat = "ppt" | "csv" | "xlsx" | "pdf" | "docx" | "txt" | "chart" | "article" | "essay";

export function detectFormat(text: string): GenFormat | null {
  const t = text.toLowerCase();
  if (t.includes("ppt") || t.includes("powerpoint") || t.includes("slides") || t.includes("presentation")) return "ppt";
  if (t.includes("csv") || t.includes("spreadsheet") || t.includes("sheet") || t.includes("excel")) return "xlsx";
  if (t.includes("pdf") || t.includes("make pdf")) return "pdf";
  if (t.includes("word") || t.includes("doc") || t.includes("document")) return "docx";
  if (t.includes("graph") || t.includes("chart") || t.includes("bar chart") || t.includes("pie chart")) return "chart";
  if (t.includes("essay") || t.includes("article")) return "essay";
  return null;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// 1. PPT - From AI text, split by headings
export async function makePPT(title: string, aiText: string) {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 });
  pptx.layout = "WIDE";
  // Title slide
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "080B12" };
  titleSlide.addText(title, { x: 0.5, y: 2.5, w: 12, h: 1, fontSize: 36, bold: true, color: "FFFFFF", align: "center" });
  titleSlide.addText("Made by AetherPulse - For Nishaal", { x: 0.5, y: 4, w: 12, h: 0.5, fontSize: 14, color: "A78BFA", align: "center" });
  // Content slides - Split by ## or lines
  const sections = aiText.split(/\n##\s|\n#\s/).filter(s => s.trim());
  sections.slice(0, 10).forEach((sec) => {
    const lines = sec.split("\n").filter(l => l.trim());
    const heading = lines[0]?.replace(/#/g, "").trim() || "Slide";
    const bullets = lines.slice(1).map(l => ({ text: l.replace(/^[-*]\s/, ""), options: { breakLine: true, fontSize: 18 } }));
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    slide.addText(heading, { x: 0.5, y: 0.3, w: 12, h: 0.8, fontSize: 28, bold: true, color: "7C3AED" });
    slide.addText(bullets.length ? bullets : [{ text: sec.slice(0, 500) }], { x: 0.5, y: 1.3, w: 12, h: 5.5, fontSize: 18, color: "1F2937", valign: "top" });
  });
  const blob = await pptx.write({ outputType: "blob" }) as unknown as Blob;
  downloadBlob(blob, `${title.slice(0, 30)}.pptx`);
}

// 2. CSV / Excel
export function makeCSV(title: string, aiText: string) {
  const lines = aiText.split("\n").filter(l => l.trim());
  const csv = lines.map(l => `"${l.replace(/"/g, '""')}"`).join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv" }), `${title.slice(0, 30)}.csv`);
}

export function makeExcel(title: string, aiText: string) {
  const rows = aiText.split("\n").filter(l => l.trim()).map(l => {
    // Split by | or , or : for columns
    if (l.includes("|")) return l.split("|").map(c => c.trim());
    if (l.includes(",")) return l.split(",").map(c => c.trim());
    return [l];
  });
  const ws = XLSX.utils.aoa_to_sheet([[title], [], ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${title.slice(0, 30)}.xlsx`);
}

// 3. PDF
export function makePDF(title: string, aiText: string) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text(title.slice(0, 60), 15, 20);
  doc.setFontSize(11);
  const split = doc.splitTextToSize(aiText.replace(/[#*`]/g, ""), 180);
  doc.text(split, 15, 35);
  doc.save(`${title.slice(0, 30)}.pdf`);
}

// 4. Word Doc
export async function makeDocx(title: string, aiText: string) {
  const paragraphs = aiText.split("\n").map(line => {
    if (line.startsWith("# ")) return new Paragraph({ text: line.replace("# ", ""), heading: HeadingLevel.HEADING_1 });
    if (line.startsWith("## ")) return new Paragraph({ text: line.replace("## ", ""), heading: HeadingLevel.HEADING_2 });
    return new Paragraph({ children: [new TextRun(line)] });
  });
  const doc = new Document({
    sections: [{ children: [new Paragraph({ text: title, heading: HeadingLevel.TITLE }), ...paragraphs] }],
  });
  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `${title.slice(0, 30)}.docx`);
}

// 5. Chart - Returns data for chart, rendered as image via canvas
export function makeChartData(aiText: string) {
  // AI should return data like: Label: Value per line
  const rows: { label: string; value: number }[] = [];
  aiText.split("\n").forEach(line => {
    const m = line.match(/(.+):\s*(\d+)/);
    if (m) rows.push({ label: m[1].trim().replace(/^[-*]\s/, ""), value: parseInt(m[2]) });
  });
  return rows;
}
