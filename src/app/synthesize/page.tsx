"use client";
import { useState } from "react";
import Link from "next/link";
import { useSimulation } from "@/store/useSimulation";
import { synthesizeIdea, AI_CONSENT_MESSAGE } from "@/lib/synthesis";

export default function SynthesizePage() {
  const { particles, addParticle } = useSimulation();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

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
    const res = await synthesizeIdea(a, b, {
      accepted: true,
      parents: [a.id, b.id],
      recentNexts: [],
    });
    setResult(res);
    setLoading(false);
  }

  function handleSave() {
    if (!result || saved) return;
    addParticle({
      title: result.title,
      content: result.content,
      visibility: "Private",
    } as any);
    setSaved(true);
    alert("Saved! Go back to homepage - you should now have 4 ideas.");
  }

  const novelty = typeof result?.noveltyScore === "number"
    ? Math.round(result.noveltyScore * 100)
    : 0;

  return (
    <main className="mx-auto max-w-2xl p-6 text-white">
      <Link href="/" className="text-sm text-slate-400">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Synthesize</h1>
      <p className="mt-2 text-sm text-slate-400">Combine 2 ideas into 1 practical experiment. Offline by default, AI only after you confirm.</p>

      <button
        onClick={handleSynthesize}
        disabled={loading}
        className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-black disabled:opacity-50"
      >
        {loading ? "Synthesizing..." : "✨ Synthesize 2 Ideas"}
      </button>

      {result && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/60 p-4">
          <h2 className="font-bold">{result.title}</h2>
          <p className="mt-2 text-sm text-slate-300">{result.content}</p>
          <p className="mt-2 text-xs text-slate-500">Novelty: {novelty}%</p>

          <button
            onClick={handleSave}
            disabled={saved}
            className="mt-4 w-full rounded-full bg-green-500 px-6 py-3 text-sm font-semibold text-black disabled:opacity-50"
          >
            {saved ? "✅ Saved to Workspace" : "💾 Save to Workspace"}
          </button>
        </div>
      )}
    </main>
  );
}
