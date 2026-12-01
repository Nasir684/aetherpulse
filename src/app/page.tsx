"use client";

import { useEffect } from "react";
import ParticleCanvas from "@/components/ParticleCanvas";
import ControlPanel from "@/components/ControlPanel";
import IdeaCard from "@/components/IdeaCard";
import { useSimulation } from "@/store/useSimulation";

export default function Home() {
  const { loadFromStorage, addParticle } = useSimulation();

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

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#080b12]">
      <ParticleCanvas />
      <ControlPanel />
      <IdeaCard />
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/[.07] bg-[#090d14]/60 px-3 py-1.5 text-[9px] tracking-[.16em] text-slate-500 backdrop-blur-md">
        AETHERPULSE <span className="mx-1.5 text-slate-700">/</span> THINK CLEARLY. BUILD PRACTICALLY.
      </div>
    </main>
  );
}
