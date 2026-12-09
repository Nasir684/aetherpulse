"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useAether } from "@/store/useAether";
export default function Missions(){
  const { missions, hydrate, hydrated, toggleMission } = useAether();
  useEffect(()=>{ hydrate(); },[]);
  if(!hydrated) return <div className="p-6 text-white">Loading...</div>;
  const open = missions.filter(m=>m.status==="open");
  const done = missions.filter(m=>m.status==="done");
  return <div className="min-h-screen bg-[#080b12] text-white max-w-3xl mx-auto p-4">
    <Link href="/" className="text-sm text-white/50">← Home</Link>
    <h1 className="text-2xl font-bold mt-2">Missions ({open.length} open)</h1>
    <div className="space-y-2 mt-4">{open.map(m=>(<div key={m.id} className="bg-white/5 p-3 rounded-xl flex justify-between"><span className="text-sm">{m.title}</span><button onClick={()=>toggleMission(m.id)} className="bg-emerald-600 px-2 py-1 rounded text-xs">Done ✓</button></div>))}
    {done.length>0 && <><h2 className="text-white/50 text-sm mt-4">Done</h2>{done.map(m=>(<div key={m.id} className="bg-white/5 p-3 rounded-xl flex justify-between opacity-60"><span className="text-sm line-through">{m.title}</span><button onClick={()=>toggleMission(m.id)} className="bg-white/10 px-2 py-1 rounded text-xs">Reopen</button></div>))}</>}</div>
  </div>;
}
