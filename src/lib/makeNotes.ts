// src/lib/makeNotes.ts
export function isNotes(text: string) {
  return text.includes("[NOTES]") && text.includes("[/NOTES]");
}

export function parseNotes(text: string) {
  const title = text.match(/\[NOTES\]([\s\S]*?)\[\/NOTES\]/)?.[1]?.trim() || "Notes";
  const body = text.split("[/NOTES]")[1]?.trim() || "";
  const lines = body.split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => ({ heading: l.startsWith("#"), text: l.replace(/^#\s*/, "").replace(/^-\s*/, "") }));
  return { title, lines };
}

export async function downloadNotesPdf(text: string) {
  const { title, lines } = parseNotes(text);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pdf.setFontSize(20);
  pdf.text(title, 105, 22, { align: "center" });
  let y = 36;
  for (const l of lines) {
    if (y > 272) { pdf.addPage(); y = 22; }
    if (l.heading) {
      y += 4;
      pdf.setFontSize(15);
      pdf.text(l.text, 20, y);
      y += 8;
      pdf.setFontSize(12);
    } else {
      const wrapped = pdf.splitTextToSize("-  " + l.text, 168);
      for (const w of wrapped) {
        if (y > 272) { pdf.addPage(); y = 22; }
        pdf.text(w, 22, y);
        y += 7;
      }
    }
  }
  pdf.setFontSize(9);
  pdf.setTextColor(140);
  pdf.text("Made with AetherPulse", 105, 288, { align: "center" });
  pdf.save(title.replace(/[^\w ]/g, "").trim() + " Notes.pdf");
}
