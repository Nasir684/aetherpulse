"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSimulation } from "@/store/useSimulation";
import { AI_CONSENT_MESSAGE } from "@/lib/synthesize";
import { localFallback } from "@/lib/localFallback";

type SynthesizeResult = {
  title: string;
  content: string;
  noveltyScore?: number;
  source?: string;
};

export default function SynthesizePage() {
  const { particles, addParticle } = useSimulation();
  const [result, setResult] = useState<SynthesizeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [searchCount, setSearchCount] = useState(0);

  useEffect(() => {
    try {
      const stored = parseInt(localStorage.getItem("aether_search_count") || "0", 10);
      setSearchCount(Number.isNaN(stored) ? 0 : stored);
    } catch { /* ignore */ }
  }, []);

  async function handleSynthesize() {
    if (particles.length < 2) {
      alert("Add at least 2 ideas first.");
      return;
    }
    // FIX: Old code mixed Private + Public arrays and could pick undefined.
    // Now we just take the first 2 ideas from the workspace.
    const a = particles[0];
    const b = particles[1];
    if (!a?.content || !b?.content) {
      alert("Add at least 2 ideas first.");
      return;
    }
    if (!confirm(AI_CONSENT_MESSAGE)) return;

    setLoading(true);
    setSaved(false);
    setResult(null);
    const newCount = searchCount + 1;
    setSearchCount(newCount);
    try {
      localStorage.setItem("aether_search_count", String(newCount));
    } catch { /* ignore */ }

    try {
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideaA: a.content, ideaB: b.content }),
      });
      if (!res.ok) throw new Error(`API failed: ${res.status}`);
      const data = await res.json() as Partial<SynthesizeResult>;
      if (!data.title || !data.content) throw new Error("Invalid API response");
      setResult({
        title: data.title,
        content: data.content,
        noveltyScore: typeof data.noveltyScore === "number" ? data.noveltyScore : 0,
        source: data.source || "api",
      });
    } catch {
      const fallback = localFallback(a.content, b.content) as Partial<SynthesizeResult>;
      setResult({
        title: fallback.title || "Combined Idea",
        content: fallback.content || `${a.content} + ${b.content}`,
        noveltyScore: typeof fallback.noveltyScore === "number" ? fallback.noveltyScore : 0,
        source: fallback.source || "local",
      });
    }
    setLoading(false);
  }

  function handleSave() {
    if (!result || saved) return;
    addParticle(result.title, result.content);
    setSaved(true);
    alert("Saved!");
  }

  const novelty = typeof result?.noveltyScore === "number" ? Math.round(result.noveltyScore * 100) : 0;

  return (
    <main className="mx-auto max-w-2xl p-6 text-white">
      <Link href="/" className="text-sm text-slate-400">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Synthesize</h1>
      <p className="mt-2 text-sm text-slate-400">Combine 2 ideas into 1 practical experiment.</p>
      <p className="mt-1 text-xs text-slate-500">Searches: {searchCount} / 5 free → then ads support AI cost</p>

      {particles.length < 2 ? (
        <div className="mt-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-200">
          You have {particles.length} / 2 ideas. Add 2 ideas first from the Home page, then come back here.
        </div>
      ) : (
        <div className="mt-4 space-y-2 text-sm text-slate-300">
          <p className="text-xs text-slate-500">Using these 2 ideas:</p>
          <p className="rounded-xl border border-white/10 bg-black/40 p-3">1. {particles[0]?.content}</p>
          <p className="rounded-xl border border-white/10 bg-black/40 p-3">2. {particles[1]?.content}</p>
        </div>
      )}

      <button onClick={handleSynthesize} disabled={loading || particles.length < 2} className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-black disabled:opacity-50">
        {loading ? "Synthesizing..." : "✨ Synthesize 2 Ideas"}
      </button>

      {result && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/60 p-4">
          <h2 className="font-bold">{result.title}</h2>
          <p className="mt-2 text-sm text-slate-300">{result.content}</p>
          <p className="mt-2 text-xs text-slate-500">Novelty: {novelty}% • Source: {result.source} {result.source === "cache" ? "(Free - Cached 💰)" : ""}</p>
          <button onClick={handleSave} disabled={saved} className="mt-4 w-full rounded-full bg-green-500 px-6 py-3 text-sm font-semibold text-black disabled:opacity-50">
            {saved ? "✅ Saved to Workspace" : "💾 Save to Workspace"}
          </button>
        </div>
      )}

      {searchCount >= 5 && (
        <div className="mt-6 rounded-xl border border-white/10 bg-black/40 p-4 text-center text-sm text-slate-400">
          📢 Ad Placeholder - Paste your AdSense Ad Unit code here
          <p className="mt-1 text-xs">Search #{searchCount} - Ads pay for AI • Grok budget = 40% of revenue</p>
        </div>
      )}
    </main>
  );
}
