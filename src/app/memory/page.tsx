"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useAether } from "@/store/useAether";
export default function MemoryPage(){
  const { memories, hydrate, hydrated, deleteMemory, toggleMemory } = useAether();
  useEffect(()=>{ hydrate(); },[]);
  if(!hydrated) return <div className="p-6 text-white">Loading...</div>;
  return <div className="min-h-screen bg-[#080b12] text-white max-w-3xl mx-auto p-4">
    <Link href="/" className="text-sm text-white/50">← Home</Link>
    <h1 className="text-2xl font-bold mt-2">What AetherPulse remembers</h1>
    <p className="text-sm text-white/60">Told, not taken. Delete anytime — it&apos;s forgotten instantly.</p>
    <div className="space-y-2 mt-4">{memories.length===0 && <div className="bg-white/5 p-4 rounded-xl text-sm">Nothing yet. In any Galaxy, tap “Remember this” on a message.</div>}
    {memories.map(m=>(
      <div key={m.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between gap-2">
        <div><span className="text-xs bg-violet-600/50 px-2 py-0.5 rounded-full">{m.category}</span><p className="text-sm mt-1">{m.text}</p><p className="text-xs text-white/30">{m.active?"Active":"Paused"}</p></div>
        <div className="flex flex-col gap-1 shrink-0"><button onClick={()=>toggleMemory(m.id)} className="bg-white/10 px-2 py-1 rounded text-xs">{m.active?"Pause":"Resume"}</button><button onClick={()=>deleteMemory(m.id)} className="bg-red-500/20 px-2 py-1 rounded text-xs">Delete</button></div>
      </div>))}
    </div>
  </div>;
}
