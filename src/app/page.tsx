"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAether } from "@/store/useAether";

export default function Home() {
  const { galaxies, messages, missions, memories, hydrate, hydrated, createGalaxy } = useAether();
  const [name, setName] = useState("");
  const [quickText, setQuickText] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);
  const router = useRouter();

  useEffect(() => { hydrate(); }, []);

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setDeferredPrompt(e); setShowInstall(true); };
    window.addEventListener("beforeinstallprompt", handler);
    if (window.matchMedia("(display-mode: standalone)").matches) setShowInstall(false);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) { alert("On iPhone: Tap Share → Add to Home Screen"); return; }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowInstall(false);
    setDeferredPrompt(null);
  };

  if (!hydrated) return <div className="min-h-screen bg-[#080b12] text-white p-6">Loading...</div>;
  const openMissions = missions.filter(m => m.status === "open").length;
  const activeMemories = memories.filter(m=>m.active).length;

  const startQuickChat = () => {
    if (!quickText.trim()) return;
    const text = quickText.trim();
    const id = createGalaxy(text.slice(0, 30));
    try { localStorage.setItem(`aether_pending_${id}`, text); } catch {}
    setQuickText("");
    router.push(`/galaxy/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <header className="pt-6 sm:pt-10 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/icon-512.png" alt="AetherPulse" className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover shrink-0" />
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold leading-none">AetherPulse</h1>
              <p className="text-white/50 text-xs sm:text-sm mt-1">Private thinking space</p>
            </div>
          </div>
          {showInstall && <button onClick={handleInstall} className="w-full sm:w-auto bg-white text-black px-4 py-2.5 rounded-full text-sm font-medium shrink-0">↓ Install App</button>}
        </header>

        <div className="flex flex-wrap gap-2 mb-6">
          <Link href="/pulse" className="flex-1 sm:flex-none text-center bg-violet-600 px-4 py-2.5 rounded-full text-sm">Daily Pulse</Link>
          <Link href="/memory" className="flex-1 sm:flex-none text-center bg-white/10 px-4 py-2.5 rounded-full text-sm">Memory ({activeMemories})</Link>
          <Link href="/missions" className="flex-1 sm:flex-none text-center bg-white/10 px-4 py-2.5 rounded-full text-sm">Missions ({openMissions})</Link>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 mb-8 max-w-2xl mx-auto w-full">
          <div className="flex gap-2">
            <input value={quickText} onChange={e=>setQuickText(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") startQuickChat(); }} placeholder="Ask anything..." className="flex-1 min-w-0 bg-transparent outline-none text-sm sm:text-base placeholder:text-white/30" />
            <button onClick={startQuickChat} className="bg-violet-600 px-4 sm:px-5 py-2.5 rounded-xl text-sm shrink-0">Ask</button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-x-2 gap-y-6 py-2">
          {galaxies.map(g => {
            const msgs = messages.filter(m=>m.galaxyId===g.id);
            const open = missions.filter(m=>m.galaxyId===g.id && m.status==="open").length;
            const size = Math.min(56 + msgs.length * 3, 96);
            const color = g.color || "#7c3aed";
            return (
              <Link key={g.id} href={`/galaxy/${g.id}`} className="flex flex-col items-center min-w-0">
                <div className="rounded-full flex items-center justify-center text-2xl sm:text-3xl transition-transform hover:scale-105 aspect-square" style={{ width: size, height: size, maxWidth: "100%", background: `radial-gradient(circle at 35% 35%, ${color}, #080b12 75%)`, boxShadow: `0 0 ${16 + msgs.length * 2}px ${color}`, border: `1px solid ${color}88` }}>{g.icon}</div>
                <div className="text-xs sm:text-sm font-medium mt-2.5 text-center truncate w-full px-1">{g.name}</div>
                <div className="text-[11px] text-white/40 mt-0.5 text-center">{msgs.length} messages {open > 0 ? `• ${open} open` : ""}</div>
              </Link>
            );
          })}
        </div>

        {galaxies.length === 0 && <p className="text-center text-white/40 text-sm py-6">No galaxies yet. Ask above to create one.</p>}

        <div className="max-w-md mx-auto mt-8 w-full">
          <div className="flex gap-2">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="New galaxy name" className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30" />
            <button onClick={()=>{ if(name.trim()){ createGalaxy(name); setName(""); } }} className="bg-white text-black px-5 rounded-full text-sm font-medium shrink-0">Create</button>
          </div>
        </div>
      </div>
    </div>
  );
}
