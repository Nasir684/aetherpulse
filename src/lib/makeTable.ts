// src/lib/makeTable.ts
export function isTable(text: string) {
  return text.includes("[TABLE]") && text.includes("[/TABLE]");
}

export function parseTable(text: string) {
  const title = text.match(/\[TABLE\]([\s\S]*?)\[\/TABLE\]/)?.[1]?.trim() || "Table";
  const body = text.split("[/TABLE]")[1]?.trim() || "";
  const rows = body
    .split("\n")
    .map((r) => r.trim())
    .filter((r) => r.includes("|"))
    .map((r) => r.split("|").map((c) => c.trim()));
  return { title, header: rows[0] || [], rows: rows.slice(1) };
}

export async function downloadTableExcel(text: string) {
  const { title, header, rows } = parseTable(text);
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
  sheet["!cols"] = header.map((h, i) => ({
    wch: Math.max(h.length, ...rows.map((r) => (r[i] || "").length)) + 3,
  }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Sheet1");
  XLSX.writeFile(book, title.replace(/[^\w ]/g, "").trim() + ".xlsx");
}
