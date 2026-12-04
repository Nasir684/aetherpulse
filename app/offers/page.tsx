// app/offers/page.tsx — Offers: 1000+ Live Deals
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Offer = { id: string; title: string; store: string; price: number; oldPrice?: number; url: string; image?: string; category: string };

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/offers")
      .then((r) => r.json())
      .then((d) => { setOffers(d.offers || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const cats = ["All", ...Array.from(new Set(offers.map((o) => o.category)))];
  const filtered = offers.filter((o) =>
    (cat === "All" || o.category === cat) &&
    (o.title + o.store).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-6xl mx-auto p-4">
        <Link href="/" className="text-sm text-white/60">← Back</Link>
        <h1 className="text-3xl font-bold mt-4">🔥 Offers — 1000+ Live Deals</h1>
        <p className="text-white/60 text-sm mt-1">Daraz • AliExpress • Temu • Amazon — Best price, direct link.</p>

        <div className="flex gap-2 mt-5">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shoes, watch, mobile..." className="flex-1 bg-white/10 border border-white/10 rounded-full px-4 py-3 text-sm outline-none" />
          <button className="bg-orange-500 px-5 rounded-full font-bold text-sm">Search</button>
        </div>

        <div className="flex gap-2 overflow-x-auto py-4">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${cat === c ? "bg-white text-black" : "bg-white/10"}`}>{c}</button>
          ))}
        </div>

        {loading && <p className="text-center text-white/50 py-10">Loading offers... ⏳</p>}
        {!loading && filtered.length === 0 && <p className="text-center text-white/50 py-10">No offers yet. Run <code>npx tsx scripts/preload.ts</code></p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-10">
          {filtered.map((o) => (
            <a key={o.id} href={o.url} target="_blank" rel="noopener noreferrer" className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:scale-[1.02] transition block">
              <div className="h-32 bg-gradient-to-br from-purple-500/30 to-orange-500/30 flex items-center justify-center text-4xl">
                {o.image ? <img src={o.image} alt={o.title} className="w-full h-full object-cover" /> : "🛍️"}
              </div>
              <div className="p-3">
                <div className="text-[10px] text-orange-300 font-bold uppercase">{o.store} • {o.category}</div>
                <div className="text-sm font-bold leading-tight mt-1 line-clamp-2 min-h-[36px]">{o.title}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-bold text-green-400">Rs {o.price.toLocaleString()}</span>
                  {o.oldPrice && <span className="text-xs text-white/40 line-through">Rs {o.oldPrice.toLocaleString()}</span>}
                </div>
                <div className="mt-3 bg-orange-500 text-center py-2 rounded-full text-xs font-bold">View Deal →</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
        }
