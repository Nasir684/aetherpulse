// components/Universe.tsx — Galaxy Grid + Search + Category Filter
"use client";
import { useState } from "react";
import Link from "next/link";

export type Galaxy = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  description: string;
  stars: string[];
};

export default function Universe({ galaxies }: { galaxies: Galaxy[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");

  const cats = ["All", ...Array.from(new Set(galaxies.map((g) => g.category)))];
  const filtered = galaxies.filter((g) => {
    const matchQ = (g.name + " " + g.description + " " + g.category).toLowerCase().includes(q.toLowerCase());
    const matchCat = cat === "All" || g.category === cat;
    return matchQ && matchCat;
  });

  const totalStars = filtered.reduce((sum, g) => sum + g.stars.length, 0);

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search 120 Galaxies... e.g. Photosynthesis, Quran, Shoes"
        className="w-full p-4 rounded-2xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 outline-none mb-4"
      />
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${cat === c ? "bg-white text-black font-bold" : "bg-white/10 text-white"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="text-sm text-white/60 mb-3">{filtered.length} Galaxies • {totalStars} Stars</div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((g) => (
          <Link key={g.id} href={`/galaxy/${g.id}`} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 hover:scale-[1.02] transition block">
            <div className="text-3xl mb-2">{g.emoji}</div>
            <div className="font-bold text-white leading-tight">{g.name}</div>
            <div className="text-xs text-white/50 mt-1 line-clamp-2">{g.description}</div>
            <div className="flex justify-between mt-3 text-xs">
              <span className="bg-purple-500/20 text-purple-200 px-2 py-1 rounded-full">{g.category}</span>
              <span className="text-white/50">⭐ {g.stars.length}</span>
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="text-center py-12 text-white/60">No galaxy found for &quot;{q}&quot;. Try another word.</div>}
    </div>
  );
}
