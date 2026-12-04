// lib/export.ts — Builds PPT / DOC / SHEET / QUIZ from any topic
// No heavy library needed — uses native formats that open in Google / Office

export type ExportFormat = "ppt" | "doc" | "sheet" | "quiz" | "txt";

export function buildExport(format: ExportFormat, topic: string, stars: string[], moons: string[] = []) {
  const title = topic.trim() || "Untitled";
  const date = new Date().toLocaleDateString("en-PK");

  // --- SHEET: CSV (Opens in Google Sheets / Excel) ---
  if (format === "sheet") {
    const rows = [
      ["Topic", "Star", "Moon / Fact", "Source"],
      ...stars.map((s, i) => [title, s, moons[i] || `Explore ${s} in Knowledge Universe`, "Knowledge Universe"]),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    return { content: csv, mime: "text/csv", filename: `${slug(title)}-sheet.csv` };
  }

  // --- QUIZ: CSV for Quiz ---
  if (format === "quiz") {
    const rows = [
      ["Question", "Option A", "Option B", "Option C", "Correct Answer"],
      ...stars.slice(0, 10).map((s) => [
        `What is the main idea of ${s}?`,
        `${s} is about basics`,
        `${s} is advanced`,
        `${s} is unrelated`,
        "A",
      ]),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    return { content: csv, mime: "text/csv", filename: `${slug(title)}-quiz.csv` };
  }

  // --- DOC: Markdown (Opens in Google Docs / Word) ---
  if (format === "doc") {
    const md = `# ${title}\n\n**From Knowledge Universe** | Date: ${date}\n\n## Overview\n${title} is a topic in the Knowledge Universe. This document contains ${stars.length} key ideas (Stars) and their details (Moons).\n\n## Stars (Key Ideas)\n${stars.map((s, i) => `### ${i + 1}. ${s}\n${moons[i] || `Explore ${s} — its meaning, examples, and how to use it in daily life.`}\n`).join("\n")}\n\n## Moons (Facts / Ideas)\n${moons.map((m) => `- ${m}`).join("\n") || "- No moons yet. Publish your idea to add moons."}\n\n---\nMade with Knowledge Universe • AetherPulse\n`;
    return { content: md, mime: "text/markdown", filename: `${slug(title)}.md` };
  }

  // --- TXT: Plain Text for WhatsApp / Copy ---
  if (format === "txt") {
    const txt = `${title.toUpperCase()}\nFrom Knowledge Universe\n\n${stars.map((s, i) => `${i + 1}. ${s}\n   ${moons[i] || ""}`).join("\n\n")}\n\n— Share from Knowledge Universe`;
    return { content: txt, mime: "text/plain", filename: `${slug(title)}.txt` };
  }

  // --- PPT: HTML Presentation (Opens in Browser, Print -> PDF -> PPT) ---
  const slides = stars.map((s, i) => `
    <section style="page-break-after:always; min-height:90vh; display:flex; flex-direction:column; justify-content:center; padding:40px; background:#080b12; color:white; font-family:sans-serif;">
      <div style="font-size:14px; opacity:0.6;">${escapeHtml(title)} • Slide ${i + 1} / ${stars.length}</div>
      <h1 style="font-size:48px; margin:16px 0;">⭐ ${escapeHtml(s)}</h1>
      <p style="font-size:20px; line-height:1.6; opacity:0.85;">${escapeHtml(moons[i] || `What is ${s}? Why does it matter? Example from daily life in Pakistan.`)} </p>
      <div style="margin-top:32px; font-size:14px; opacity:0.5;">Knowledge Universe • AetherPulse</div>
    </section>
  `).join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(title)} - PPT</title></head><body style="margin:0;">
  <section style="min-height:90vh; display:flex; flex-direction:column; justify-content:center; align-items:center; background:linear-gradient(135deg,#7c3aed,#db2777); color:white; font-family:sans-serif; padding:40px; text-align:center;">
    <div style="font-size:64px;">🌌</div><h1 style="font-size:56px; margin:16px 0;">${escapeHtml(title)}</h1><p style="font-size:20px; opacity:0.9;">${stars.length} Stars • Knowledge Universe</p><p style="font-size:14px; opacity:0.7;">Press Ctrl+P → Save as PDF → Import to PowerPoint</p>
  </section>${slides}</body></html>`;

  return { content: html, mime: "text/html", filename: `${slug(title)}-presentation.html` };
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "topic";
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
