import ParticleHero from "./components/ParticleHero";
"use client";

import { useEffect } from "react";
import ParticleCanvas from "@/components/ParticleCanvas";
import ControlPanel from "@/components/ControlPanel";
import IdeaCard from "@/components/IdeaCard";
import { useSimulation } from "@/store/useSimulation";

export default function Home() {
  const { loadFromStorage, particles, addParticle } = useSimulation();

  useEffect(() => {
    loadFromStorage();

    // Seed a few demo particles if empty
    const timer = setTimeout(() => {
      if (useSimulation.getState().particles.length === 0) {
        addParticle("Quantum entanglement", "Spooky action at a distance between particles");
        addParticle("Human memory", "How experiences form lasting neural patterns");
        addParticle("Generative AI", "Models that create new content from patterns");
        addParticle("City traffic flow", "Emergent patterns from individual drivers");
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [loadFromStorage, addParticle]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#080c18]">
      <ParticleCanvas />
      <ControlPanel />
      <IdeaCard />

      {/* Subtle bottom branding */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] text-white/20 tracking-widest uppercase">
        AetherPulse · Knowledge has physics
      </div>
      <ParticleHero />
    </main>
  );
}
