"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAether } from "@/store/useAether";

export default function Home() {
  const { galaxies, messages, missions, memories, hydrate, hydrated, createGalaxy } = useAether();
  const [name, setName] = useState("");
  useEffect(() => { hydrate(); }, []);

  if (!hydrated) return <div className="min-h-screen bg-[#080b12] text-white p-6">Loading AetherPulse...</div>;
  const openMissions = missions.filter(m => m.status === "open").length;
  const activeMemories = memories.filter(m=>m.active).length;

  return (
    <div className="min-h-screen bg-[#080b12] text-white overflow-hidden relative">
      {/* Tiny background stars */}
      <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

      <div className="max-w-2xl mx-auto px-5 pb-10 relative z-10">
        <header className="pt-10 pb-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight">🌌 AetherPulse</h1>
          <p className="text-white/50 text-sm mt-2">Your private universe. Tap a star to open it.</p>
        </header>

        <div className="flex justify-center gap-4 text-xs text-white/40 mb-2">
          <span>{galaxies.length} Stars</span><span>•</span>
          <span>{openMissions} Missions</span><span>•</span>
          <span>{activeMemories} Memories</span>
        </div>

        <div className="flex justify-center gap-2 my-4">
          <Link href="/pulse" className="bg-violet-600 px-4 py-2 rounded-full text-sm">✨ Daily Pulse</Link>
          <Link href="/memory" className="bg-white/10 px-4 py-2 rounded-full text-sm">Memory ({activeMemories})</Link>
          <Link href="/missions" className="bg-white/10 px-4 py-2 rounded-full text-sm">🎯 Missions ({openMissions})</Link>
        </div>

        {/* STAR FIELD */}
        <div className="flex flex-wrap justify-center gap-6 py-8">
          {galaxies.map(g => {
            const msgs = messages.filter(m=>m.galaxyId===g.id);
            const open = missions.filter(m=>m.galaxyId===g.id && m.status==="open").length;
            const size = Math.min(64 + msgs.length * 4, 120);
            const color = g.color || "#7c3aed";
            return (
              <Link key={g.id} href={`/galaxy/${g.id}`} className="flex flex-col items-center w-[110px]">
                <div
                  className="rounded-full flex items-center justify-center text-3xl transition-transform hover:scale-110"
                  style={{
                    width: size, height: size,
                    background: `radial-gradient(circle at 35% 35%, ${color}, #080b12 75%)`,
                    boxShadow: `0 0 ${20 + msgs.length * 2}px ${color}, 0 0 ${40 + msgs.length * 3}px ${color}55`,
                    border: `1px solid ${color}88`,
                  }}
                >
                  {g.icon}
                </div>
                <div className="text-sm font-medium mt-3 text-center leading-tight">{g.name}</div>
                <div className="text-[11px] text-white/40 mt-1 text-center">
                  {msgs.length} msgs {open > 0 ? `• ${open} open` : ""}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="max-w-md mx-auto">
          <p className="text-center text-xs text-white/30 mb-2">✨ Birth a new star</p>
          <div className="flex gap-2">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="New Galaxy name... e.g. Health"
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30 text-center" />
            <button onClick={()=>{ if(name.trim()){ createGalaxy(name); setName(""); } }} className="bg-white text-black px-5 rounded-full text-sm font-medium">+ Star</button>
          </div>
        </div>

        <p className="text-[11px] text-white/20 mt-10 text-center">Bigger star = more active • Local-first • Memory is visible & deletable</p>
      </div>
    </div>
  );
}
