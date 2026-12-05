// app/galaxy/[id]/page.tsx — Galaxy Detail: 10 Stars
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGalaxies } from "@/lib/redis";

export default async function GalaxyPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const resolvedParams = await params;
  const galaxies = await getGalaxies();
  const galaxy = galaxies.find((g: any) => g.id === resolvedParams.id);
  if (!galaxy) return notFound();

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-4xl mx-auto p-4">
        <Link href="/" className="text-sm text-white/60">← Back to Universe</Link>
        <div className="mt-6 bg-white/5 border border-white/10 rounded-3xl p-6 text-center">
          <div className="text-6xl">{galaxy.emoji}</div>
          <h1 className="text-3xl font-bold mt-3">{galaxy.name}</h1>
          <p className="text-white/60 mt-2">{galaxy.description}</p>
          <span className="inline-block mt-3 bg-purple-500/20 text-purple-200 px-3 py-1 rounded-full text-xs">{galaxy.category} • {galaxy.stars?.length || 0} Stars</span>
        </div>

        <h2 className="text-lg font-bold mt-6 mb-3">⭐ {galaxy.stars?.length || 0} Stars — Click to Explore 30 Moons</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {(galaxy.stars || []).map((star: string) => (
            <Link key={star} href={`/galaxy/${galaxy.id}/star/${encodeURIComponent(star)}`} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 hover:scale-[1.01] transition block">
              <div className="font-bold">⭐ {star}</div>
              <div className="text-xs text-white/50 mt-1">30 Moons • Facts + Ideas + Actions →</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
