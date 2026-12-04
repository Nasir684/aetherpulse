// components/StarView.tsx — 30 Moons + Offer Strip + Export + Publish
"use client";
import { useState } from "react";
import type { Moon } from "@/lib/moons";

export default function StarView({ star, galaxy, moons, offers }: { star: string; galaxy: string; moons: Moon[]; offers: any[] }) {
  const [tab, setTab] = useState<"all" | "fact" | "idea" | "action">("all");
  const [copied, setCopied] = useState(false);

  const filtered = tab === "all" ? moons : moons.filter((m) => m.type === tab);

  const shareText = `🌌 ${star} — from Knowledge Universe\n\n${moons.slice(0, 3).map((m) => `${m.emoji} ${m.title}: ${m.detail}`).join("\n\n")}\n\nExplore: ${typeof window !== "undefined" ? window.location.href : ""}`;

  const copy = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const download = (format: string) => {
    window.open(`/api/export?format=${format}&topic=${encodeURIComponent(star)}`, "_blank");
  };

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {(["all", "fact", "idea", "action"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm capitalize ${tab === t ? "bg-white text-black font-bold" : "bg-white/10"}`}>
            {t === "all" ? `All (${moons.length})` : t === "fact" ? `📖 Facts (${moons.filter((m) => m.type === "fact").length})` : t === "idea" ? `💡 Ideas (${moons.filter((m) => m.type === "idea").length})` : `✅ Actions (${moons.filter((m) => m.type === "action").length})`}
          </button>
        ))}
      </div>

      {/* Offers Strip */}
      {offers.length > 0 && (
        <div className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-500/30 rounded-2xl p-4 mb-4">
          <div className="font-bold mb-2">🔥 Related Offers in DI Khan</div>
          <div className="flex gap-3 overflow-x-auto">
            {offers.map((o: any) => (
              <a key={o.id} href={`https://wa.me/${o.whatsapp}?text=${encodeURIComponent(`Hi! I want: ${o.title} - Rs ${o.price}`)}`} target="_blank" className="min-w-[220px] bg-black/40 rounded-xl p-3 block">
                <div className="text-2xl">{o.image}</div>
                <div className="font-bold text-sm mt-1">{o.title}</div>
                <div className="text-xs text-white/60">{o.shop}</div>
                <div className="mt-2"><span className="font-bold text-green-400">Rs {o.price}</span> <s className="text-white/40 text-xs">Rs {o.oldPrice}</s> <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full ml-1">{o.discount}</span></div>
                <div className="mt-2 text-xs bg-green-500 text-white text-center py-1.5 rounded-lg font-bold">💬 Order on WhatsApp</div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Moons */}
      <div className="grid md:grid-cols-2 gap-3">
        {filtered.map((m) => (
          <div key={m.id} className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2"><span className="text-xl">{m.emoji}</span><span className="font-bold">{m.title}</span><span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full ${m.type === "fact" ? "bg-blue-500/20 text-blue-200" : m.type === "idea" ? "bg-yellow-500/20 text-yellow-200" : "bg-green-500/20 text-green-200"}`}>{m.type}</span></div>
            <p className="text-sm text-white/70 mt-2 leading-relaxed">{m.detail}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="font-bold mb-3">📤 Share & Export</div>
        <div className="flex flex-wrap gap-2">
          <button onClick={copy} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold">{copied ? "✅ Copied!" : "📋 Copy"}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" className="bg-green-500 px-4 py-2 rounded-full text-sm font-bold">💬 WhatsApp</a>
          <button onClick={() => download("ppt")} className="bg-orange-500 px-4 py-2 rounded-full text-sm font-bold">📊 PPT</button>
          <button onClick={() => download("doc")} className="bg-blue-500 px-4 py-2 rounded-full text-sm font-bold">📄 DOC</button>
          <button onClick={() => download("sheet")} className="bg-green-600 px-4 py-2 rounded-full text-sm font-bold">📗 SHEET</button>
          <button onClick={() => download("quiz")} className="bg-purple-500 px-4 py-2 rounded-full text-sm font-bold">❓ QUIZ</button>
        </div>
        <form action="/api/publish" method="POST" className="mt-4 flex gap-2">
          <input type="hidden" name="star" value={star} />
          <input type="hidden" name="galaxy" value={galaxy} />
          <input name="idea" required placeholder="💡 Your idea about this star? Publish as Moon #31..." className="flex-1 p-3 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" />
          <button className="bg-purple-600 px-4 py-2 rounded-xl text-sm font-bold">Publish</button>
        </form>
      </div>
    </div>
  );
}
