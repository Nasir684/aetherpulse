import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FEATURES } from "@/lib/features";

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = FEATURES.find((x) => x.slug === slug);
  if (!f) return {};
  return {
    title: `${f.title} | AetherPulse`,
    description: f.description,
    alternates: { canonical: `https://aetherpulse.wanalab.org/features/${f.slug}` },
    openGraph: {
      title: `${f.title} | AetherPulse`,
      description: f.tagline,
      url: `https://aetherpulse.wanalab.org/features/${f.slug}`,
      siteName: "AetherPulse",
      type: "website",
    },
  };
}

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FEATURES.find((x) => x.slug === slug);
  if (!f) notFound();

  const related = FEATURES.filter((x) => x.slug !== f.slug && x.audience === f.audience).slice(0, 4);

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Link href="/" className="text-sm text-white/50">← AetherPulse</Link>

        <p className="text-5xl mt-8">{f.icon}</p>
        <h1 className="text-3xl font-bold mt-4 leading-tight">{f.title}</h1>
        <p className="text-lg text-white/70 mt-3">{f.tagline}</p>
        <p className="text-base text-white/80 mt-5 leading-relaxed">{f.description}</p>

        <ul className="mt-6 space-y-2">
          {f.bullets.map((b) => (
            <li key={b} className="flex gap-2 text-sm text-white/80">
              <span className="text-emerald-400">✓</span><span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-4">
          <p className="text-xs text-white/50">Try asking this</p>
          <p className="text-sm mt-1">“{f.example}”</p>
        </div>

        <Link href={f.target} className="inline-block mt-8 bg-white text-black px-8 py-3.5 rounded-full font-bold text-sm">
          Open {f.title.split(":")[0]} →
        </Link>
        <p className="text-xs text-white/40 mt-3">Free. No sign up. Works in English, Urdu and Roman Urdu.</p>

        <h2 className="text-lg font-semibold mt-12">More features</h2>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {related.map((r) => (
            <Link key={r.slug} href={`/features/${r.slug}`} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10">
              <p className="text-2xl">{r.icon}</p>
              <p className="text-sm font-medium mt-2">{r.title}</p>
              <p className="text-xs text-white/50 mt-1">{r.tagline}</p>
            </Link>
          ))}
        </div>

        <footer className="mt-12 border-t border-white/10 pt-4 flex gap-4 text-xs text-white/50 flex-wrap">
          <Link href="/features">All Features</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </footer>
      </div>
    </main>
  );
}
