"use client";

import { useState } from "react";
import { useSimulation } from "@/store/useSimulation";
import { extractKeywords, relevanceScore } from "@/lib/keywords";
import { X, Sparkles, Eye, EyeOff, Rocket, Check, ArrowRight, Hammer } from "lucide-react";

export default function IdeaCard() {
  const {
    particles,
    galaxies,
    selectedId,
    selectParticle,
    nextParticle,
    keepParticle,
    doIt,
    publishParticle,
    hideParticle,
    improveParticle,
  } = useSimulation();

  const [improveText, setImproveText] = useState("");
  const [showImprove, setShowImprove] = useState(false);

  if (!selectedId) return null;

  const particle = particles.find((p) => p.id === selectedId);
  if (!particle) return null;

  const parents = particles.filter((p) =>
    particle.parentIds.includes(p.id)
  );

  const galaxy = galaxies.find((g) => g.id === particle.galaxyId);

  // v1.8: Relevance = particle keywords vs galaxy keywords
  const relevance = galaxy
    ? relevanceScore(particle.keywords, galaxy.topKeywords)
    : { score: 0, matches: 0 };

  const parentA = parents[0]?.title ?? "Original";
  const parentB = parents[1]?.title ?? null;

  return (
    <div className="absolute bottom-4 right-4 z-20 w-96 max-w-[calc(100vw-2rem)]">
      <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: particle.color }}
            />
            <h2 className="text-base font-semibold text-white leading-tight">
              {particle.title}
            </h2>
          </div>
          <button
            onClick={() => selectParticle(null)}
            className="text-white/40 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* v1.8: Visibility + Galaxy + Creator */}
        <div className="flex flex-wrap gap-1.5 text-[11px] mb-3">
          <span className="bg-white/10 rounded-full px-2 py-0.5 text-white/80 flex items-center gap-1">
            <Eye className="w-3 h-3" /> {particle.visibility}
          </span>
          <span className="bg-white/10 rounded-full px-2 py-0.5 text-white/80">
            Galaxy: {galaxy?.name ?? "—"} • {galaxy?.label ?? ""}
          </span>
          <span className="bg-white/10 rounded-full px-2 py-0.5 text-white/80">
            By: {particle.authorId}
          </span>
          <span className="bg-white/10 rounded-full px-2 py-0.5 text-white/80">
            v{particle.version}
          </span>
        </div>

        <p className="text-sm text-white/70 leading-relaxed mb-4">
          {particle.text || particle.content}
        </p>

        {/* v1.8: Keywords */}
        {particle.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {particle.keywords.map((k) => (
              <span key={k} className="text-[11px] bg-sky-500/20 text-sky-200 rounded-full px-2 py-0.5">
                {k}
              </span>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-xs mb-4">
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Mass</div>
            <div className="text-white font-medium">{particle.mass}</div>
          </div>
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Energy</div>
            <div className="text-white font-medium">{particle.energy ?? 1}</div>
          </div>
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Relevance</div>
            <div className="text-white font-medium">{relevance.score}%</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs mb-4">
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Novelty</div>
            <div className="text-white font-medium">
              {particle.noveltyScore ? `${(particle.noveltyScore * 100).toFixed(0)}%` : "—"}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Keywords matched</div>
            <div className="text-white font-medium">{relevance.matches}/{particle.keywords.length}</div>
          </div>
        </div>

        {/* v1.8: Lineage — Parent A × Parent B, NOT collision */}
        {parents.length > 0 && (
          <div className="border-t border-white/10 pt-3 mb-3">
            <div className="flex items-center gap-1.5 text-xs text-white/40 mb-2">
              <Sparkles className="w-3 h-3" />
              Created by {parentA}{parentB ? ` × ${parentB}` : ""}
            </div>
            <div className="space-y-1">
              {parents.map((p) => (
                <button
                  key={p.id}
                  onClick={() => selectParticle(p.id)}
                  className="block text-xs text-sky-300/80 truncate hover:text-sky-200 text-left"
                >
                  • {p.title} — by {p.authorId}
                </button>
              ))}
            </div>
            {particle.parentAuthors?.length > 0 && (
              <div className="text-[11px] text-white/40 mt-1">Parent authors: {particle.parentAuthors.join(", ")}</div>
            )}
          </div>
        )}

        {/* v1.8: Improvement History */}
        {particle.history?.length > 0 && (
          <div className="border-t border-white/10 pt-3 mb-3">
            <div className="text-xs text-white/40 mb-2">Improvement history ({particle.history.length})</div>
            <div className="space-y-1 max-h-20 overflow-y-auto">
              {particle.history.map((h, i) => (
                <div key={i} className="text-xs text-white/60 truncate">v{i + 1}: {h}</div>
              ))}
            </div>
          </div>
        )}

        {/* v1.8: Actions — replaces no actions */}
        <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
          <button onClick={() => nextParticle(particle.id)} className="flex items-center gap-1 text-xs bg-sky-500 hover:bg-sky-400 text-white rounded-lg px-3 py-1.5">
            <ArrowRight className="w-3 h-3" /> NEXT
          </button>
          <button onClick={() => keepParticle(particle.id)} className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-1.5">
            <Check className="w-3 h-3" /> KEEP
          </button>
          <button onClick={() => doIt(particle.id)} className="flex items-center gap-1 text-xs bg-emerald-500/80 hover:bg-emerald-400 text-white rounded-lg px-3 py-1.5">
            DO IT
          </button>
          <button onClick={() => publishParticle(particle.id)} className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-1.5">
            <Rocket className="w-3 h-3" /> PUBLISH
          </button>
          <button onClick={() => hideParticle(particle.id)} className="flex items-center gap-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg px-3 py-1.5">
            <EyeOff className="w-3 h-3" /> HIDE
          </button>
          <button onClick={() => { setShowImprove(!showImprove); setImproveText(particle.text); }} className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-1.5">
            <Hammer className="w-3 h-3" /> IMPROVE
          </button>
        </div>

        {showImprove && (
          <div className="mt-3">
            <textarea
              value={improveText}
              onChange={(e) => setImproveText(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white outline-none"
              rows={3}
              placeholder="Write improved version…"
            />
            <button
              onClick={() => { if (improveText.trim()) { improveParticle(particle.id, improveText.trim()); setShowImprove(false); } }}
              className="mt-2 text-xs bg-sky-500 hover:bg-sky-400 text-white rounded-lg px-3 py-1.5"
            >
              Save as new version (keep original)
            </button>
          </div>
        )}

        {particle.visibility === "Hidden" && (
          <p className="text-[11px] text-white/50 mt-3">Public copy hidden. Public discovery removed. Private copy kept.</p>
        )}
      </div>
    </div>
  );
    }
