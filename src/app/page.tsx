"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import { cleanGalaxies } from "@/lib/cleanup";
import { galaxyCover, coverBySeed } from "@/lib/cloudinary";

export default function Home() {
  const { galaxies, messages, missions, hydrate, hydrated, createGalaxy } = useAether();
  const [name, setName] = useState("");
  const [quickText, setQuickText] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [studentName] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_name") || "Nishaal" : "Nishaal");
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

  const showPopup = (id: string) => {
    setActiveTooltip(id);
    setTimeout(() => setActiveTooltip((cur) => (cur === id ? null : cur)), 2200);
  };

  if (!hydrated) return <div className="min-h-screen bg-[#080b12] text-white p-6">Loading...</div>;
  const { active: cleanActiveGalaxies, archived: archivedGalaxies } = cleanGalaxies(galaxies);

  const startQuickChat = () => {
    if (!quickText.trim()) return;
    const text = quickText.trim();
    const lower = text.toLowerCase().trim();
    const junk = ["hi", "hello", "hey", "ok", "who", "who are you", "what", "hii", "hi there", "hello there"];
    if (junk.includes(lower) || text.length < 3) {
      setQuickText("");
      router.push(`/galaxy/tutor`);
      return;
    }
    const id = createGalaxy(text.slice(0, 30));
    try { localStorage.setItem(`aether_pending_${id}`, text); } catch {}
    setQuickText("");
    router.push(`/galaxy/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white select-text">
      <style>{`
        @keyframes twinkle { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(0.92); } }
        .galaxy-star { animation: twinkle 2.8s ease-in-out infinite; }
      `}</style>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        {/* Header - Sirf Logo */}
        <header className="pt-6 sm:pt-10 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/icon-512.png" alt="AetherPulse" className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover" />
            <h1 className="text-xl sm:text-2xl font-semibold">AetherPulse</h1>
          </div>
          {showInstall && <button onClick={handleInstall} className="bg-white text-black px-4 py-2 rounded-full text-sm font-medium">↓ Install</button>}
        </header>

        {/* Ask - Sirf Input */}
        <div className="max-w-2xl mx-auto w-full mb-8">
          <ChatInput value={quickText} onChange={setQuickText} onSend={startQuickChat} placeholder={`Ask anything, ${studentName}...`} buttonText="Ask" onFile={(f) => setQuickText(prev => prev ? prev + ` [Attached: ${f.name}]` : `[Attached: ${f.name}]`)} />
        </div>

        {/* Galaxies */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-white/50">Galaxies ({cleanActiveGalaxies.length})</p>
          {archivedGalaxies.length > 0 && (
            <button onClick={() => setShowArchived(!showArchived)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">
              {showArchived ? "Hide Archived" : `Archived (${archivedGalaxies.length})`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-4 py-2">
          {cleanActiveGalaxies.map((g, i) => {
            const msgs = messages.filter(m=>m.galaxyId===g.id);
            const color = g.color || "#7c3aed";
            const size = Math.min(26 + msgs.length * 1, 36);
            const isActive = activeTooltip === g.id;
            return (
              <div key={g.id} className="relative flex flex-col items-center min-w-0">
                <Link
                  href={`/galaxy/${g.id}`}
                  onMouseEnter={() => setActiveTooltip(g.id)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  onClick={(e) => { if (!isActive) { e.preventDefault(); showPopup(g.id); } }}
                  className="flex flex-col items-center min-w-0"
                >
                  <div className="galaxy-star rounded-full flex items-center justify-center hover:scale-110 aspect-square" style={{ width: size, height: size, // @ts-ignore
                    "--glow": color, animationDelay: `${(i % 5) * 0.4}s`, background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 35%, #080b12 78%)`, border: `1px solid ${color}99`, fontSize: size * 0.45 }}>{g.icon}</div>
                  <div className="text-[8px] sm:text-[9px] text-white/50 mt-1.5 text-center truncate w-full px-0.5 leading-none">{g.name.split(" ")[0]}</div>
                </Link>
                {isActive && (
                  <div className="absolute left-1/2 -translate-x-1/2 -top-1 -translate-y-full z-30 w-[132px] bg-[#1a1d28] border border-white/15 rounded-lg overflow-hidden shadow-xl pointer-events-none">
                    <img src={galaxyCover(g.name, g.name) || coverBySeed(g.name)} alt={g.name} className="w-full h-[60px] object-cover" onError={(e) => { (e.target as any).src = coverBySeed(g.name); }} />
                    <div className="p-2">
                      <p className="text-[11px] font-medium leading-tight">{g.name}</p>
                      <p className="text-[9px] text-white/60 mt-1">{g.summary || "Tap again to open"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {showArchived && archivedGalaxies.length > 0 && (
          <div className="mt-4 border-t border-white/10 pt-3">
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-4 py-2 opacity-50">
              {archivedGalaxies.map((g) => (
                <Link key={g.id} href={`/galaxy/${g.id}`} className="flex flex-col items-center min-w-0">
                  <div className="rounded-full flex items-center justify-center aspect-square w-[28px] h-[28px] text-sm" style={{ background: "#222", border: "1px solid #444" }}>{g.icon}</div>
                  <div className="text-[8px] text-white/40 mt-1 text-center truncate w-full">{g.name.split(" ")[0]}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {cleanActiveGalaxies.length === 0 && <p className="text-center text-white/40 text-xs py-6">No galaxies yet.</p>}

        <div className="max-w-md mx-auto mt-8 w-full">
          <div className="flex gap-2">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="New galaxy name" autoComplete="off" className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30" />
            <button onClick={()=>{ if(name.trim()){ createGalaxy(name); setName(""); } }} className="bg-white text-black px-5 rounded-full text-sm font-medium">Create</button>
          </div>
        </div>
      </div>
    </div>
  );
                }
