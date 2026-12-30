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
  const others = FEATURES.filter((x) => x.slug !== f.slug);

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <p className="text-base text-white/50">
          <Link href="/" className="text-sky-400 underline underline-offset-4">AetherPulse</Link>
          {" / "}
          <Link href="/features" className="text-sky-400 underline underline-offset-4">Features</Link>
          {" / "}
          <span className="text-white/70">{f.title}</span>
        </p>

        <p className="text-6xl mt-10">{f.icon}</p>
        <h1 className="text-4xl font-bold mt-5 leading-tight">{f.title}</h1>
        <p className="text-xl text-white/70 mt-4 leading-relaxed">{f.tagline}</p>

        <h2 className="text-2xl font-semibold mt-12">What it does</h2>
        <p className="text-lg text-white/85 mt-4 leading-8">{f.description}</p>
        <p className="text-lg text-white/85 mt-4 leading-8">
          It is one of the free tools inside{" "}
          <Link href="/features" className="text-sky-400 underline underline-offset-4">AetherPulse Features</Link>,
          built for students, parents and teachers in Pakistan. You can also try{" "}
          {related.slice(0, 2).map((r, i) => (
            <span key={r.slug}>
              {i > 0 && " and "}
              <Link href={`/features/${r.slug}`} className="text-sky-400 underline underline-offset-4">{r.title}</Link>
            </span>
          ))}
          .
        </p>

        <h2 className="text-2xl font-semibold mt-12">What you get</h2>
        <ul className="mt-5 space-y-3">
          {f.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-base text-white/85 leading-7">
              <span className="text-emerald-400">✓</span><span>{b}</span>
            </li>
          ))}
        </ul>

        <h2 className="text-2xl font-semibold mt-12">Try it</h2>
        <div className="mt-5 bg-white/5 border border-white/10 rounded-2xl p-5">
          <p className="text-sm text-white/50">Try asking this</p>
          <p className="text-base mt-2 leading-7">“{f.example}”</p>
        </div>

        <Link href={f.target} className="inline-block mt-8 bg-white text-black px-8 py-4 rounded-full font-bold text-base">
          Try it free →
        </Link>
        <p className="text-sm text-white/40 mt-4">Free. No sign up. Works in English, Urdu and Roman Urdu.</p>

        <h2 className="text-2xl font-semibold mt-14">More features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
          {related.map((r) => (
            <Link key={r.slug} href={`/features/${r.slug}`} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10">
              <p className="text-3xl">{r.icon}</p>
              <p className="text-base font-medium mt-3 leading-6 text-sky-400 underline underline-offset-4">{r.title}</p>
              <p className="text-sm text-white/50 mt-2 leading-6">{r.tagline}</p>
            </Link>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mt-14">All AetherPulse tools</h2>
        <ul className="mt-5 space-y-3">
          {others.map((o) => (
            <li key={o.slug} className="text-base leading-7">
              <Link href={`/features/${o.slug}`} className="text-sky-400 underline underline-offset-4">{o.title}</Link>
              <span className="text-white/50"> - {o.tagline}</span>
            </li>
          ))}
        </ul>

        <footer className="mt-14 border-t border-white/10 pt-5 flex gap-5 text-sm flex-wrap">
          <Link href="/features" className="text-sky-400 underline underline-offset-4">All Features</Link>
          <Link href="/about" className="text-sky-400 underline underline-offset-4">About</Link>
          <Link href="/contact" className="text-sky-400 underline underline-offset-4">Contact</Link>
          <Link href="/privacy" className="text-sky-400 underline underline-offset-4">Privacy</Link>
          <Link href="/terms" className="text-sky-400 underline underline-offset-4">Terms</Link>
        </footer>
      </div>
    </main>
  );
}
