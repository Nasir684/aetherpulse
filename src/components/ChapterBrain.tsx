// src/components/ChapterBrain.tsx
"use client";
import { useEffect, useState } from "react";

export default function ChapterBrain({ student, studentClass }: { student: string; studentClass: string }) {
  const [chapters, setChapters] = useState<{ name: string; chars: number }[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const r = await fetch(`/api/chapters?class=${encodeURIComponent(studentClass)}`).then(r => r.json()).catch(() => null);
    if (r?.chapters) setChapters(r.chapters);
  }
  useEffect(() => { load(); }, [studentClass]);

  async function onPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      // Reuse same PDF logic as Tutor: pdfjs
      const buf = await file.arrayBuffer();
      const pdfjs: any = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
      const pdf = await pdfjs.getDocument({ data: buf }).promise;
      let full = "";
      for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        full += `\nPage ${i}: ` + content.items.map((it: any) => it.str).join(" ");
      }
      const name = file.name.replace(".pdf", "").slice(0, 40) || "Chapter";
      const res = await fetch("/api/chapters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentClass, name, text: full }),
      });
      const d = await res.json();
      if (d.ok) { await load(); alert(`✅ ${name} saved! ${d.chars} chars`); }
      else alert("Upload fail: " + d.error);
    } catch { alert("PDF read fail - Try text PDF, not scanned image"); }
    setUploading(false);
  }

  async function ask() {
    if (!question.trim()) return;
    setLoading(true); setAnswer("");
    const res = await fetch("/api/chapters/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, studentClass, student }),
    });
    const d = await res.json();
    setLoading(false);
    setAnswer(d.ok ? d.text : "❌ " + d.error);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">📚 Chapter Brain - Sirf Kitab Se</p>
      <p className="text-[11px] text-white/50 mb-2">Teacher Chapter PDF upload karega, Aether sirf usi se jawab dega. No guessing.</p>

      <div className="flex gap-2 flex-wrap mb-2">
        <label className="bg-violet-600 px-3 py-2 rounded-full text-xs font-medium cursor-pointer">
          {uploading ? "Upload ho raha..." : "📄 Chapter PDF Upload Karo"}
          <input type="file" accept=".pdf" onChange={onPdf} className="hidden" />
        </label>
        <button onClick={load} className="bg-white/10 px-3 py-2 rounded-full text-xs">🔄 Refresh</button>
      </div>

      {chapters.length > 0 ? (
        <div className="flex flex-wrap gap-1 mb-2">
          {chapters.map(c => (
            <span key={c.name} className="bg-emerald-600/20 border border-emerald-400/30 px-2 py-1 rounded-full text-[11px]">
              📖 {c.name} ({Math.round(c.chars / 1000)}k)
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-amber-300 mb-2">Abhi koi chapter nahi. Upar se PDF upload karo.</p>
      )}

      <div className="flex gap-2">
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Chapter se poocho... e.g. Photosynthesis kya hai?" className="flex-1 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
        <button onClick={ask} disabled={loading} className="bg-emerald-500 text-black px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">
          {loading ? "..." : "Kitab Se Poochho"}
        </button>
      </div>

      {loading && <p className="text-xs text-amber-300 mt-2">⏳ Chapters mein dhoond raha hoon...</p>}
      {answer && (
        <div className="mt-3 bg-[#0f1a12] border border-emerald-500/30 rounded-xl p-3">
          <p className="text-xs text-white/90 whitespace-pre-wrap leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}
