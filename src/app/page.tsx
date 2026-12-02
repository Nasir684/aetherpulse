"use client";

import { useEffect } from "react";
import Link from "next/link";
import ParticleCanvas from "@/components/ParticleCanvas";
import ControlPanel from "@/components/ControlPanel";
import IdeaCard from "@/components/IdeaCard";
import { useSimulation } from "@/store/useSimulation";

export default function Home() {
  const { loadFromStorage, addParticle, forgetMe, missions, particles } = useSimulation();

  useEffect(() => {
    loadFromStorage();
    const timer = setTimeout(() => {
      // v1.8: Seed ONLY if empty, and ONLY as Private
      if (useSimulation.getState().particles.length === 0) {
        addParticle("Reduce food waste at home", "A practical challenge: help a household use ingredients before they expire.");
        addParticle("Weekly meal planning", "A lightweight routine for planning meals around available ingredients.");
        addParticle("Shared neighborhood tools", "Make useful equipment easier for neighbors to borrow instead of buying.");
        addParticle("Simple energy savings", "Find low-cost ways to reduce everyday household energy use.");
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [loadFromStorage, addParticle]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#080b12]">
      <ParticleCanvas />
      <ControlPanel />
      <IdeaCard />

      {/* v1.8: Privacy + Missions bar */}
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

      {/* NEW: Synthesize button - goes to /synthesize */}
      <div className="absolute top-4 left-4 z-20">
        <Link
          href="/synthesize"
          className="rounded-full border border-white/10 bg-black/60 px-4 py-1.5 text-[11px] text-white/80 hover:bg-black/80 backdrop-blur-md"
        >
          ✨ Synthesize →
        </Link>
      </div>

      {/* UPDATED: Bottom bar - now with clickable legal links for Google */}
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
