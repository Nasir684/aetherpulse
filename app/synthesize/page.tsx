// app/synthesize/page.tsx — Synthesize 2 Ideas = New Idea
"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function SynthesizeInner() {
  const params = useSearchParams();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urlA = params.get("parentA") || "";
    const urlB = params.get("parentB") || "";
    // Pehle URL ko priority do, agar URL khaali hai tabhi localStorage se lo
    if (urlA || urlB) {
      setA(urlA);
      setB(urlB);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem("blackhole_parents") || "[]");
      if (saved[0]) setA(saved[0]);
      if (saved[1]) setB(saved[1]);
    } catch {}
  }, [params]);

  const run = async () => {
    if (!a.trim() || !b.trim()) return alert("Dono ideas likho!");
    setLoading(true);
    setResult("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: `Combine these 2 ideas into 1 powerful new idea in Roman Urdu + English, with name, steps, and business angle: 1) ${a} 2) ${b}` }),
      });
      const data = await res.json();
      setResult(data.reply || "No result");
    } catch {
      setResult("Network error. Try again.");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-2xl mx-auto p-4">
        <Link href="/" className="text-sm text-white/60">← Back</Link>
        <h1 className="text-3xl font-bold mt-4 text-center">✨ Synthesize Ideas</h1>
        <p className="text-center text-white/60 text-sm mt-1">2 Ideas dalo → Aether naya Idea bana dega</p>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 mt-6 space-y-3">
          <div>
            <label className="text-xs text-white/60 font-bold">IDEA A 🅰️</label>
            <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Pehla idea..." className="w-full mt-1 bg-white/10 border border-white/10 rounded-xl p-3 text-sm outline-none" />
          </div>
          <div className="text-center text-2xl">➕</div>
          <div>
            <label className="text-xs text-white/60 font-bold">IDEA B 🅱️</label>
            <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Doosra idea..." className="w-full mt-1 bg-white/10 border border-white/10 rounded-xl p-3 text-sm outline-none" />
          </div>
          <button onClick={run} disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-3 rounded-full font-bold disabled:opacity-50">
            {loading ? "Synthesizing... ✨" : "✨ Synthesize → New Idea"}
          </button>
        </div>

        {result && (
          <div className="bg-white/5 border border-purple-500/30 rounded-3xl p-5 mt-4">
            <h2 className="font-bold mb-2">🎉 Your New Idea:</h2>
            <p className="text-sm whitespace-pre-wrap leading-relaxed text-white/90">{result}</p>
            <button onClick={() => navigator.clipboard.writeText(result)} className="mt-4 bg-white text-black px-4 py-2 rounded-full text-xs font-bold">📋 Copy Idea</button>
          </div>
        )}

        <div className="flex justify-center gap-2 mt-5 flex-wrap">
          <button onClick={() => { setA("Online Quran Teaching"); setB("AI Homework Helper"); }} className="text-xs bg-white/10 px-3 py-2 rounded-full">Try: Quran + AI</button>
          <button onClick={() => { setA("DI Khan Honey Business"); setB("Instagram Reels"); }} className="text-xs bg-white/10 px-3 py-2 rounded-full">Try: Honey + Reels</button>
        </div>
      </div>
    </main>
  );
}

export default function SynthesizePage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#080b12] text-white p-10 text-center">Loading...</div>}><SynthesizeInner /></Suspense>;
}
