"use client";
import { useEffect, useState } from "react";

type Particle = {
  id: string;
  title?: string;
  content?: string;
  text?: string;
};

export default function BlackHole({ onSwallow, particles }: { onSwallow: (id: string) => void; particles: Particle[] }) {
  const [isHungry, setIsHungry] = useState(false);
  const [swallowed, setSwallowed] = useState<string[]>([]);

  // Hawking Radiation - Spits random idea every 40s
  const [radiation, setRadiation] = useState("What if your idea could bend time?");
  useEffect(() => {
    const ideas = [
      "What if your idea could bend time?",
      "What if 2 failures = 1 breakthrough?",
      "What if the universe is testing you?",
      "What if your smallest idea is the singularity?",
    ];
    const t = setInterval(() => {
      setRadiation(ideas[Math.floor(Math.random() * ideas.length)]);
    }, 40000);
    return () => clearInterval(t);
  }, []);

  const getLabel = (p: Particle) => (p.content || p.title || p.text || "Idea").slice(0, 25);

  return (
    <div className="relative w-full h-[420px] flex items-center justify-center overflow-hidden bg-black rounded-[24px] border border-purple-900/50">
      {/* STARS */}
      <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(1px 1px at 20% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(1.5px 1.5px at 80% 20%, #a78bfa, transparent), radial-gradient(1px 1px at 40% 80%, white, transparent), radial-gradient(1px 1px at 90% 90%, white, transparent)" }} />

      {/* HAWKING RADIATION TEXT */}
      <div className="absolute top-3 left-0 right-0 text-center text-[11px] text-purple-300/80 animate-pulse px-4">
        ✨ Hawking Radiation: {radiation}
      </div>

      {/* ACCRETION DISK - Orbiting Particles */}
      <div className="absolute w-[280px] h-[280px] rounded-full border border-orange-500/20 animate-[spin_12s_linear_infinite]">
        {particles.slice(0, 5).map((p, i) => (
          <div key={p.id || i} className="absolute w-3 h-3 bg-orange-400 rounded-full shadow-[0_0_12px_#fb923c]" style={{ top: `${50 + 48 * Math.sin((i * 72 * Math.PI) / 180)}%`, left: `${50 + 48 * Math.cos((i * 72 * Math.PI) / 180)}%` }} />
        ))}
      </div>
      <div className="absolute w-[220px] h-[220px] rounded-full border border-yellow-400/20 animate-[spin_8s_linear_infinite_reverse]" />

      {/* BLACK HOLE CORE */}
      <div
        onMouseEnter={() => setIsHungry(true)}
        onMouseLeave={() => setIsHungry(false)}
        className={`relative z-10 w-[120px] h-[120px] rounded-full bg-black border-4 transition-all duration-500 cursor-pointer flex items-center justify-center ${isHungry ? "border-purple-400 scale-110 shadow-[0_0_80px_#a855f7]" : "border-purple-900 shadow-[0_0_50px_#7c3aed]"}`}
      >
        <div className="w-[70px] h-[70px] rounded-full bg-black shadow-[inset_0_0_20px_#000]" />
        <div className="absolute text-white text-[10px] font-bold text-center leading-tight">
          SINGULARITY<br />
          <span className="text-purple-300 text-[9px] font-normal">Drop 2 Ideas Here</span>
        </div>
        <div className="absolute -inset-3 rounded-full border border-purple-500/30 animate-ping" />
      </div>

      {/* TIME DILATION LABEL */}
      <div className="absolute bottom-3 left-3 text-[10px] text-white/50">
        ⏳ Time Dilation: {isHungry ? "Time Slowing... 0.2x" : "Normal Time 1.0x"}
      </div>
      <div className="absolute bottom-3 right-3 text-[10px] text-white/50">
        Swallowed: {swallowed.length} / 2
      </div>

      {/* PARTICLES TO SWALLOW - Click to feed */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-2 px-3 flex-wrap">
        {particles.length === 0 && (
          <p className="text-[11px] text-white/60">Add 2 ideas first from the workspace.</p>
        )}
        {particles.map((p: any) => (
          <button
            key={p.id}
            onClick={() => {
              if (!swallowed.includes(p.id)) {
                const next = [...swallowed, p.id];
                setSwallowed(next);
                onSwallow(p.id);
                if (next.length >= 2) setTimeout(() => setSwallowed([]), 1000);
              }
            }}
            className={`text-[11px] px-3 py-1.5 rounded-full border truncate max-w-[140px] transition-all ${swallowed.includes(p.id) ? "bg-purple-600 text-white border-purple-400 scale-95 opacity-50 line-through" : "bg-white/10 text-white border-white/20 hover:bg-purple-600 hover:scale-105"}`}
          >
            {swallowed.includes(p.id) ? "🕳️ " : "🌟 "}{getLabel(p)}
          </button>
        ))}
      </div>
    </div>
  );
}
