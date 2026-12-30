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
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link href="/" className="text-base text-white/50">← AetherPulse</Link>

        <p className="text-6xl mt-10">{f.icon}</p>
        <h1 className="text-4xl font-bold mt-5 leading-tight">{f.title}</h1>
        <p className="text-xl text-white/70 mt-4 leading-relaxed">{f.tagline}</p>
        <p className="text-lg text-white/85 mt-6 leading-8">{f.description}</p>

        <ul className="mt-8 space-y-3">
          {f.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-base text-white/85 leading-7">
              <span className="text-emerald-400">✓</span><span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 bg-white/5 border border-white/10 rounded-2xl p-5">
          <p className="text-sm text-white/50">Try asking this</p>
          <p className="text-base mt-2 leading-7">“{f.example}”</p>
        </div>

        <Link href={f.target} className="inline-block mt-10 bg-white text-black px-8 py-4 rounded-full font-bold text-base">
          Open {f.title.split(":")[0]} →
        </Link>
        <p className="text-sm text-white/40 mt-4">Free. No sign up. Works in English, Urdu and Roman Urdu.</p>

        <h2 className="text-2xl font-semibold mt-14">More features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
          {related.map((r) => (
            <Link key={r.slug} href={`/features/${r.slug}`} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10">
              <p className="text-3xl">{r.icon}</p>
              <p className="text-base font-medium mt-3 leading-6">{r.title}</p>
              <p className="text-sm text-white/50 mt-2 leading-6">{r.tagline}</p>
            </Link>
          ))}
        </div>

        <footer className="mt-14 border-t border-white/10 pt-5 flex gap-5 text-sm text-white/50 flex-wrap">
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
