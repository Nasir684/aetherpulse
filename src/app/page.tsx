"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ParticleCanvas from "@/components/ParticleCanvas";
import ControlPanel from "@/components/ControlPanel";
import IdeaCard from "@/components/IdeaCard";
import BlackHole from "@/components/BlackHole";
import { useSimulation } from "@/store/useSimulation";

export default function Home() {
  const { loadFromStorage, addParticle, forgetMe, missions, particles } = useSimulation();
  const [showBlackHole, setShowBlackHole] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadFromStorage();
    const timer = setTimeout(() => {
      if (useSimulation.getState().particles.length === 0) {
        addParticle("Reduce food waste at home", "A practical challenge: help a household use ingredients before they expire.");
        addParticle("Weekly meal planning", "A lightweight routine for planning meals around available ingredients.");
        addParticle("Shared neighborhood tools", "Make useful equipment easier for neighbors to borrow instead of buying.");
        addParticle("Simple energy savings", "Find low-cost ways to reduce everyday household energy use.");
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [loadFromStorage, addParticle]);

  // FIXED: Black Hole now carries the 2 ideas to Synthesize - NO MORE LOOP
  const handleSwallow = (id: string) => {
    const next = [...selectedIds, id];
    setSelectedIds(next);
    if (next.length >= 2) {
      const p1: any = particles.find((p: any) => p.id === next[0]);
      const p2: any = particles.find((p: any) => p.id === next[1]);
      const title1 = p1?.title || p1?.text || "";
      const title2 = p2?.title || p2?.text || "";
      try {
        localStorage.setItem("blackhole_parents", JSON.stringify([title1, title2]));
      } catch {}
      setTimeout(() => {
        setShowBlackHole(false);
        setSelectedIds([]);
        window.location.href = `/synthesize?parentA=${encodeURIComponent(title1)}&parentB=${encodeURIComponent(title2)}`;
      }, 800);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#080b12]">
      <ParticleCanvas />
      <ControlPanel />
      <IdeaCard />

      {/* TOP RIGHT: Privacy + Missions */}
      <div className="absolute top-4 right-4 z-20 flex gap-2">
        <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-md">
          {particles.filter((p) => p.visibility === "Private").length} Private •{" "}
          {particles.filter((p) => p.visibility === "Public").length} Public •{" "}
          {missions.length} Missions
        </span>
        <button
          onClick={() => {
            if (confirm("Forget Me? This clears local actions + anonymizes author to Anonymous. Your ideas stay, but actions are cleared.")) {
              forgetMe();
            }
          }}
          className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] text-white/80 hover:bg-black/80 backdrop-blur-md"
        >
          Forget Me
        </button>
      </div>

      {/* TOP LEFT: Synthesize + Black Hole Toggle */}
      <div className="absolute top-4 left-4 z-20 flex gap-2">
        <Link
          href="/synthesize"
          className="rounded-full border border-white/10 bg-black/60 px-4 py-1.5 text-[11px] text-white/80 hover:bg-black/80 backdrop-blur-md"
        >
          ✨ Synthesize →
        </Link>
        <button
          onClick={() => setShowBlackHole(!showBlackHole)}
          className="rounded-full border border-purple-500/50 bg-purple-900/60 px-4 py-1.5 text-[11px] text-white font-bold hover:bg-purple-800 backdrop-blur-md shadow-[0_0_20px_#a855f7]"
        >
          {showBlackHole ? "✖ Close Black Hole" : "🕳️ Open Black Hole"}
        </button>
      </div>

      {/* BLACK HOLE OVERLAY - Center of Universe */}
      {showBlackHole && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-[520px]">
            <BlackHole particles={particles} onSwallow={handleSwallow} />
            <p className="text-center text-[11px] text-white/60 mt-2">
              Click 2 stars below the Black Hole to feed it → It will take you to Synthesize
            </p>
          </div>
        </div>
      )}

      {/* BOTTOM BAR */}
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <div className="whitespace-nowrap rounded-full border border-white/[.07] bg-[#090d14]/60 px-3 py-1.5 text-[9px] tracking-[.16em] text-slate-500 backdrop-blur-md">
          AETHERPULSE <span className="mx-1.5 text-slate-700">/</span> PRIVATE BY DEFAULT • 100% OFFLINE
        </div>
        <nav className="flex gap-3 rounded-full border border-white/[.07] bg-[#090d14]/60 px-4 py-1.5 text-[11px] text-slate-400 backdrop-blur-md">
          <Link href="/about" className="hover:text-white">About</Link>
          <span className="text-slate-700">•</span>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <span className="text-slate-700">•</span>
          <Link href="/terms" className="hover:text-white">Terms</Link>
          <span className="text-slate-700">•</span>
          <Link href="/contact" className="hover:text-white">Contact</Link>
        </nav>
      </div>
    </main>
  );
          }
