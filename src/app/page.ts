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

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4 max-w-3xl mx-auto">
      <header className="py-6">
        <h1 className="text-3xl font-bold">🌌 AetherPulse</h1>
        <p className="text-white/60 mt-1">Private personal agent for clear thinking. I remember what matters to you.</p>
        <div className="flex gap-2 mt-4 text-sm">
          <Link href="/pulse" className="bg-violet-600 px-3 py-2 rounded-lg">Daily Pulse</Link>
          <Link href="/memory" className="bg-white/10 px-3 py-2 rounded-lg">Memory ({memories.filter(m=>m.active).length})</Link>
          <Link href="/missions" className="bg-white/10 px-3 py-2 rounded-lg">Missions ({openMissions})</Link>
        </div>
      </header>

      <div className="flex gap-2 mb-4">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="New Galaxy name... e.g. Health"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none" />
        <button onClick={()=>{ if(name.trim()){ createGalaxy(name); setName(""); } }} className="bg-violet-600 px-4 rounded-lg">+ New</button>
      </div>

      <h2 className="text-white/50 text-sm mb-2">YOUR GALAXIES</h2>
      <div className="space-y-3">
        {galaxies.map(g => {
          const msgs = messages.filter(m=>m.galaxyId===g.id);
          const open = missions.filter(m=>m.galaxyId===g.id && m.status==="open").length;
          return (
            <Link key={g.id} href={`/galaxy/${g.id}`} className="block bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10">
              <div className="flex justify-between"><span className="text-lg font-semibold">{g.icon} {g.name}</span><span className="text-xs text-white/40">{msgs.length} messages • {open} open</span></div>
              <p className="text-sm text-white/60 mt-1">{g.summary || "Tap to open — tell me what you're working on here."}</p>
            </Link>
          );
        })}
      </div>
      <p className="text-xs text-white/30 mt-6 text-center">Local-first • Told, not taken • Memory is visible & deletable</p>
    </div>
  );
    }
