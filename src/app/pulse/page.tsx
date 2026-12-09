"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useAether } from "@/store/useAether";
export default function Pulse(){
  const { galaxies, messages, missions, memories, hydrate, hydrated } = useAether();
  useEffect(()=>{ hydrate(); },[]);
  if(!hydrated) return <div className="p-6 text-white">Loading...</div>;
  const open = missions.filter(m=>m.status==="open");
  const last = [...messages].sort((a,b)=>b.createdAt-a.createdAt)[0];
  return <div className="min-h-screen bg-[#080b12] text-white max-w-3xl mx-auto p-4">
    <Link href="/" className="text-sm text-white/50">← Home</Link>
    <h1 className="text-2xl font-bold mt-2">☀️ Daily Pulse</h1>
    <div className="space-y-3 mt-4">
      <div className="bg-white/5 p-4 rounded-xl"><b>You have {open.length} open missions</b><p className="text-sm text-white/60">{open.slice(0,3).map(m=>`• ${m.title}`).join("\n") || "No missions — nice."}</p></div>
      <div className="bg-white/5 p-4 rounded-xl"><b>You remember {memories.filter(m=>m.active).length} things</b><p className="text-sm text-white/60">{memories.filter(m=>m.active).slice(0,2).map(m=>`• ${m.text}`).join("\n") || "Tell me one thing to remember."}</p></div>
      <div className="bg-white/5 p-4 rounded-xl"><b>Continue where you left off</b><p className="text-sm text-white/60">{last ? last.text.slice(0,120) : "Start a Galaxy above."}</p>{last && <Link href={`/galaxy/${last.galaxyId}`} className="text-violet-300 text-sm underline">Open that Galaxy →</Link>}</div>
      <p className="text-xs text-white/30">Pulse is generated on-open from your local data. No push, no surveillance.</p>
    </div>
  </div>;
}
