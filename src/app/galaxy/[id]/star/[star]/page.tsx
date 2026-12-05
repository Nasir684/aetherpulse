// app/galaxy/[id]/star/[star]/page.tsx — Star Detail: 30 Moons
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGalaxies } from "@/lib/redis";

export default async function StarPage({ params }: { params: Promise<{ id: string; star: string }> | { id: string; star: string } }) {
  const resolvedParams = await params;
  const galaxies = await getGalaxies();
  const galaxy = galaxies.find((g: any) => g.id === resolvedParams.id);
  if (!galaxy) return notFound();

  const starName = decodeURIComponent(resolvedParams.star);

  // Agar star is galaxy me hai hi nahi to 404
  if (!galaxy.stars?.includes(starName)) return notFound();

  // 30 Moons generate karo — 10 Facts + 10 Ideas + 10 Actions
  const moons = [
    ...Array.from({ length: 10 }, (_, i) => ({ type: "💡 Fact", title: `${starName} — Fact ${i + 1}`, desc: `Important fact about ${starName}. Learn, save aur share karo.` })),
    ...Array.from({ length: 10 }, (_, i) => ({ type: "⭐ Idea", title: `${starName} — Idea ${i + 1}`, desc: `New idea related to ${starName}. Isko Synthesize me use karo.` })),
    ...Array.from({ length: 10 }, (_, i) => ({ type: "🚀 Action", title: `${starName} — Action ${i + 1}`, desc: `Practical step for ${starName}. Aaj hi try karo.` })),
  ];

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-4xl mx-auto p-4">
        <Link href={`/galaxy/${galaxy.id}`} className="text-sm text-white/60">← Back to {galaxy.name}</Link>
        <div className="mt-6 bg-white/5 border border-white/10 rounded-3xl p-6 text-center">
          <div className="text-5xl">⭐</div>
          <h1 className="text-2xl md:text-3xl font-bold mt-3">{starName}</h1>
          <p className="text-white/60 text-sm mt-1">Galaxy: {galaxy.emoji} {galaxy.name} • 30 Moons</p>
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            <a href="/synthesize" className="bg-purple-600 px-4 py-2 rounded-full text-xs font-bold">✨ Synthesize This Star</a>
            <a href="/offers" className="bg-orange-500 px-4 py-2 rounded-full text-xs font-bold">🔥 Related Offers</a>
          </div>
        </div>

        <h2 className="text-lg font-bold mt-6 mb-3">🌙 30 Moons</h2>
        <div className="grid md:grid-cols-2 gap-3 pb-10">
          {moons.map((m, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="text-xs text-purple-300 font-bold">{m.type} • Moon {i + 1}</div>
              <div className="font-bold mt-1 text-sm">{m.title}</div>
              <p className="text-xs text-white/60 mt-1">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
