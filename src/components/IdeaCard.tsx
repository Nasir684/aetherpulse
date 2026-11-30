"use client";

import { useSimulation } from "@/store/useSimulation";
import { X, Sparkles } from "lucide-react";

export default function IdeaCard() {
  const { particles, selectedId, selectParticle } = useSimulation();

  if (!selectedId) return null;

  const particle = particles.find((p) => p.id === selectedId);
  if (!particle) return null;

  const parents = particles.filter((p) =>
    particle.parentIds.includes(p.id)
  );

  return (
    <div className="absolute bottom-4 right-4 z-20 w-96 max-w-[calc(100vw-2rem)]">
      <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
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

        <p className="text-sm text-white/70 leading-relaxed mb-4">
          {particle.content}
        </p>

        <div className="grid grid-cols-3 gap-2 text-xs mb-4">
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Mass</div>
            <div className="text-white font-medium">
              {particle.mass.toFixed(1)}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Charge</div>
            <div className="text-white font-medium">
              {particle.charge > 0 ? "+" : ""}
              {particle.charge.toFixed(2)}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg px-2 py-1.5">
            <div className="text-white/40">Novelty</div>
            <div className="text-white font-medium">
              {particle.noveltyScore
                ? `${(particle.noveltyScore * 100).toFixed(0)}%`
                : "—"}
            </div>
          </div>
        </div>

        {parents.length > 0 && (
          <div className="border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5 text-xs text-white/40 mb-2">
              <Sparkles className="w-3 h-3" />
              Born from collision of
            </div>
            <div className="space-y-1">
              {parents.map((p) => (
                <div
                  key={p.id}
                  className="text-xs text-sky-300/80 truncate"
                >
                  • {p.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
