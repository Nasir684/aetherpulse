"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSimulation } from "@/store/useSimulation";
import { AI_CONSENT_MESSAGE } from "@/lib/synthesis";

export default function SynthesizePage() {
  const { particles, addParticle } = useSimulation();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [searchCount, setSearchCount] = useState(0);

  // Load search count - so ads stay after refresh
  useEffect(() => {
    const c = parseInt(localStorage.getItem("aether_search_count") || "0");
    setSearchCount(c);
  }, []);

  const publics = particles.filter((p) => p.visibility === "Public");
  const privates = particles.filter((p) => p.visibility === "Private");

  async function handleSynthesize() {
    if (privates.length < 2 && publics.length < 2) {
      alert("Add at least 2 ideas first.");
      return;
    }
    const a = privates[0] || publics[0];
    const b = privates[1] || publics[1];
    if (!confirm(AI_CONSENT_MESSAGE)) return;
    setLoading(true);
    setSaved(false);
    setResult(null);

    // Count search + save it
    const newCount = searchCount + 1;
    setSearchCount(newCount);
    localStorage.setItem("aether_search_count", String(newCount));

    try {
      // Call safe API: Cache + Billing Guard (40% rule)
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideaA: a.content, ideaB: b.content }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      // Local fallback - $0 cost if API fails
      setResult({
        title: `${a.content} + ${b.content}`,
        content: `Try this experiment: Combine ${a.content} with ${b.content} for 7 days and track one result.`,
        source: "local",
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

      <button onClick={handleSynthesize} disabled={loading} className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-black disabled:opacity-50">
        {loading ? "Synthesizing..." : "✨ Synthesize 2 Ideas"}
      </button>

      {result && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/60 p-4">
          <h2 className="font-bold">{result.title}</h2>
          <p className="mt-2 text-sm text-slate-300">{result.content}</p>
          <p className="mt-2 text-xs text-slate-500">
            Novelty: {novelty}% • Source: {result.source || "local"} {result.source === "cache" ? "(Free - Cached 💰)" : ""}
          </p>
          <button onClick={handleSave} disabled={saved} className="mt-4 w-full rounded-full bg-green-500 px-6 py-3 text-sm font-semibold text-black disabled:opacity-50">
            {saved ? "✅ Saved to Workspace" : "💾 Save to Workspace"}
          </button>
        </div>
      )}

      {/* YOUR ADS - After 5 Searches */}
      {searchCount >= 5 && (
        <div className="mt-6 rounded-xl border border-white/10 bg-black/40 p-4 text-center text-sm text-slate-400">
          📢 Ad Placeholder - Paste your AdSense Ad Unit code here
          <p className="mt-1 text-xs">Search #{searchCount} - Ads pay for AI • Grok budget = 40% of revenue</p>
        </div>
      )}
    </main>
  );
}
