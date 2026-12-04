// app/page.tsx — MERGED: AetherPulse + Knowledge Universe
// Keeps: ParticleCanvas, ControlPanel, IdeaCard, BlackHole, Synthesize
// Adds: 120 Galaxies, Search Algorithm, Homescreen, Offers, Category Filter

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ParticleCanvas from "@/components/ParticleCanvas";
import ControlPanel from "@/components/ControlPanel";
import IdeaCard from "@/components/IdeaCard";
import BlackHole from "@/components/BlackHole";
import { useSimulation } from "@/store/useSimulation";
import { InstallButton } from "@/components/InstallButton";
import { suggestForGenericQuestion } from "@/lib/intent-algorithm";

type Galaxy = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  description: string;
  stars: string[];
};

const CATEGORIES = [
  "All", "Science", "Islam", "Pakistan", "Fashion", "Business",
  "Health", "Tech", "Education", "Home", "Sports", "World", "Growth",
];

export default function Home() {
  const { loadFromStorage, addParticle, forgetMe, missions, particles } = useSimulation();
  const [showBlackHole, setShowBlackHole] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // --- NEW: Knowledge Universe State ---
  const [galaxies, setGalaxies] = useState<Galaxy[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedGalaxy, setSelectedGalaxy] = useState<Galaxy | null>(null);
  const [suggestion, setSuggestion] = useState<any>(null);
  const [showGalaxies, setShowGalaxies] = useState(false); // Toggle: Particles vs Galaxies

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

  // Load 120 Galaxies from Redis
  useEffect(() => {
    fetch("/api/galaxies")
      .then((r) => r.json())
      .then((data) => setGalaxies(data.galaxies || []))
      .catch(() => {});
  }, []);

  // FIXED: Black Hole now carries the 2 ideas to Synthesize - NO MORE LOOP
  const handleSwallow = (id: string) => {
    const next = [...selectedIds, id];
    setSelectedIds(next);
    if (next.length >= 2) {
      const p1: any = particles.find((p: any) => p.id === next[0]);
      const p2: any = particles.find((p: any) => p.id === next[1]);
      const title1 = p1?.title || p1?.text || "";
      const title2 = p2?.title || p2?.text || "";
      try {
        localStorage.setItem("blackhole_parents", JSON.stringify([title1, title2]));
      } catch {}
      setTimeout(() => {
        setShowBlackHole(false);
        setSelectedIds([]);
        window.location.href = `/synthesize?parentA=${encodeURIComponent(title1)}&parentB=${encodeURIComponent(title2)}`;
      }, 800);
    }
  };

  const handleSearch = (e: any) => {
    e.preventDefault();
    if (!search.trim()) return;
    const result = suggestForGenericQuestion(search);
    setSuggestion(result);
    setSelectedGalaxy(null);
    setShowGalaxies(true);
  };

  const filteredGalaxies = galaxies.filter((g) => filter === "All" || g.category === filter);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#080b12] text-white">
      <ParticleCanvas />
      <ControlPanel />
      <IdeaCard />

      {/* TOP RIGHT: Privacy + Missions */}
      <div className="absolute top-4 right-4 z-20 flex gap-2">
        <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-md">
          {particles.filter((p) => p.visibility === "Private").length} Private •{" "}
          {particles.filter((p) => p.visibility === "Public").length} Public •{" "}
          {missions.length} Missions
        </span>
        <button
          onClick={() => {
            if (confirm("Forget Me? This clears local actions + anonymizes author to Anonymous. Your ideas stay, but actions are cleared.")) {
              forgetMe();
            }
          }}
          className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] text-white/80 hover:bg-black/80 backdrop-blur-md"
        >
          Forget Me
        </button>
      </div>

      {/* TOP LEFT: Synthesize + Black Hole + Universe Toggle */}
      <div className="absolute top-4 left-4 z-20 flex gap-2 flex-wrap max-w-[80vw]">
        <Link
          href="/synthesize"
          className="rounded-full border border-white/10 bg-black/60 px-4 py-1.5 text-[11px] text-white/80 hover:bg-black/80 backdrop-blur-md"
        >
          ✨ Synthesize →
        </Link>
        <button
          onClick={() => setShowBlackHole(!showBlackHole)}
          className="rounded-full border border-purple-500/50 bg-purple-900/60 px-4 py-1.5 text-[11px] text-white font-bold hover:bg-purple-800 backdrop-blur-md shadow-[0_0_20px_#a855f7]"
        >
          {showBlackHole ? "✖ Close Black Hole" : "🕳️ Open Black Hole"}
        </button>
        <button
          onClick={() => setShowGalaxies(!showGalaxies)}
          className="rounded-full border border-white/20 bg-white text-black px-4 py-1.5 text-[11px] font-bold hover:bg-gray-200 backdrop-blur-md"
        >
          {showGalaxies ? "✨ Hide Universe" : "🌌 Show 120 Galaxies"}
        </button>
      </div>

      {/* BLACK HOLE OVERLAY - Center of Universe */}
      {showBlackHole && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-[520px]">
            <BlackHole particles={particles} onSwallow={handleSwallow} />
            <p className="text-center text-[11px] text-white/60 mt-2">
              Click 2 stars below the Black Hole to feed it → It will take you to Synthesize
            </p>
          </div>
        </div>
      )}

      {/* === NEW: KNOWLEDGE UNIVERSE PANEL — Slides over ParticleCanvas === */}
      {showGalaxies && (
        <div className="absolute inset-0 z-20 overflow-y-auto bg-black/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto p-4 pt-16 pb-24">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-2 mb-4 sticky top-16 z-10 bg-black/90 py-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search anything... Shoes, Photosynthesis, Business..."
                className="flex-1 bg-white/10 border border-white/20 rounded-full px-4 py-3 text-sm outline-none placeholder:text-gray-500"
              />
              <button className="bg-white text-black px-5 rounded-full font-bold text-sm">Search</button>
            </form>

            {/* Suggestion Result */}
            {suggestion && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
                <h2 className="text-lg font-bold">{suggestion.headline}</h2>
                <p className="text-sm text-gray-400 mb-4">{suggestion.subHeadline}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                  {suggestion.advancedStars.map((s: any) => (
                    <button key={s.slug} className="text-left bg-white/10 hover:bg-white/20 rounded-xl p-3">
                      <div className="font-bold text-sm">⭐ {s.name}</div>
                      <div className="text-xs text-gray-400">{s.reason} → Explore</div>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestion.exportSuggestions.map((ex: any) => (
                    <button key={ex.format} className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold">{ex.label}</button>
                  ))}
                </div>
                {suggestion.showOffers && (
                  <div className="mt-4 bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 rounded-xl p-3">
                    <p className="font-bold">🔥 Related Offers For {suggestion.originalQuestion}</p>
                    <p className="text-xs text-gray-300">Connects to /api/offers?keyword={suggestion.offerKeyword}</p>
                    <button className="mt-3 bg-white text-black px-4 py-2 rounded-full text-xs font-bold">📗 Export All Offers as Sheet</button>
                  </div>
                )}
                <button onClick={() => setSuggestion(null)} className="mt-4 text-xs text-gray-500 underline">Clear search → Show Universe</button>
              </div>
            )}

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-2">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => { setFilter(c); setSelectedGalaxy(null); }} className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold ${filter === c ? "bg-white text-black" : "bg-white/10"}`}>
                  {c}
                </button>
              ))}
            </div>

            {/* Galaxies as Dots */}
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-3">
              {filteredGalaxies.map((g) => (
                <button key={g.id} onClick={() => setSelectedGalaxy(g)} className="flex flex-col items-center gap-1 p-2">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-pink-500 flex items-center justify-center text-xl shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:scale-110 transition">
                    {g.emoji}
                  </div>
                  <span className="text-[11px] text-center leading-tight line-clamp-2">{g.name}</span>
                  <span className="text-[9px] text-gray-500">{g.category}</span>
                </button>
              ))}
            </div>
            {filteredGalaxies.length === 0 && <p className="text-center text-gray-500 py-10">No galaxies. Run <code>npx tsx scripts/preload.ts</code></p>}

            {/* Galaxy Detail */}
            {selectedGalaxy && (
              <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex justify-between">
                  <div>
                    <h2 className="text-xl font-bold">{selectedGalaxy.emoji} {selectedGalaxy.name}</h2>
                    <p className="text-sm text-gray-400">{selectedGalaxy.description}</p>
                  </div>
                  <button onClick={() => setSelectedGalaxy(null)}>✕</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                  {selectedGalaxy.stars.map((star) => (
                    <button key={star} className="text-left bg-white/10 hover:bg-white/20 rounded-xl p-3">
                      <div className="font-bold text-sm">⭐ {star}</div>
                      <div className="text-xs text-gray-400">Explore → 30 Moons</div>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold">📋 Copy Galaxy</button>
                  <button className="bg-white/10 px-4 py-2 rounded-full text-xs font-bold">📄 Doc</button>
                  <button className="bg-white/10 px-4 py-2 rounded-full text-xs font-bold">📊 PPT</button>
                  <button className="bg-white/10 px-4 py-2 rounded-full text-xs font-bold">📗 Sheet</button>
                </div>
                <button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 py-3 rounded-full font-bold text-sm">+ Publish Your Idea To This Galaxy</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM BAR — Your Original */}
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 pointer-events-none">
        <div className="whitespace-nowrap rounded-full border border-white/[.07] bg-[#090d14]/60 px-3 py-1.5 text-[9px] tracking-[.16em] text-slate-500 backdrop-blur-md">
          AETHERPULSE <span className="mx-1.5 text-slate-700">/</span> PRIVATE BY DEFAULT • 100% OFFLINE
        </div>
        <nav className="flex gap-3 rounded-full border border-white/[.07] bg-[#090d14]/60 px-4 py-1.5 text-[11px] text-slate-400 backdrop-blur-md pointer-events-auto">
          <Link href="/about" className="hover:text-white">About</Link>
          <span className="text-slate-700">•</span>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <span className="text-slate-700">•</span>
          <Link href="/terms" className="hover:text-white">Terms</Link>
          <span className="text-slate-700">•</span>
          <Link href="/contact" className="hover:text-white">Contact</Link>
        </nav>
      </div>

      <InstallButton />
    </main>
  );
                 }
