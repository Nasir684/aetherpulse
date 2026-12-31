// src/lib/makeEssay.ts
export function isEssay(text: string) {
  return text.includes("[ESSAY]") && text.includes("[/ESSAY]");
}

export function parseEssay(text: string) {
  const title = text.match(/\[ESSAY\]([\s\S]*?)\[\/ESSAY\]/)?.[1]?.trim() || "Essay";
  const body = text.split("[/ESSAY]")[1]?.trim() || "";
  const paras = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return { title, paras, words: body.split(/\s+/).filter(Boolean).length };
}

export async function downloadEssayWord(text: string) {
  const { title, paras } = parseEssay(text);
  const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import("docx");
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 },
          children: [new TextRun({ text: title, bold: true, size: 36 })] }),
        ...paras.map((p) => new Paragraph({ spacing: { after: 200, line: 360 },
          children: [new TextRun({ text: p, size: 24 })] })),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400 },
          children: [new TextRun({ text: "Made with AetherPulse", size: 18, color: "888888" })] }),
      ],
    }],
  });
  const blob = await Packer.toBlob(doc);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = title.replace(/[^\w ]/g, "").trim() + ".docx";
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function downloadEssayPdf(text: string) {
  const { title, paras } = parseEssay(text);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pdf.setFontSize(20);
  pdf.text(title, 105, 22, { align: "center" });
  pdf.setFontSize(12);
  let y = 36;
  for (const p of paras) {
    const lines = pdf.splitTextToSize(p, 170);
    for (const line of lines) {
      if (y > 275) { pdf.addPage(); y = 22; }
      pdf.text(line, 20, y);
      y += 7;
    }
    y += 5;
  }
  pdf.setFontSize(9);
  pdf.setTextColor(140);
  pdf.text("Made with AetherPulse", 105, 288, { align: "center" });
  pdf.save(title.replace(/[^\w ]/g, "").trim() + ".pdf");
}
