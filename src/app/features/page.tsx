import type { Metadata } from "next";
import Link from "next/link";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = {
  title: "All Features | AetherPulse",
  description: "AI tutor for students, Black Hole fact checker, deep research, flashcards, MCQ exams and more. Free, no sign up, in English, Urdu and Roman Urdu.",
  alternates: { canonical: "https://aetherpulse.wanalab.org/features" },
  openGraph: {
    title: "All Features | AetherPulse",
    description: "AI tutor, fact checker, deep research, flashcards and MCQ exams. Free, no sign up.",
    url: "https://aetherpulse.wanalab.org/features",
    siteName: "AetherPulse",
    type: "website",
  },
};

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-3xl mx-auto px-5 py-10">
        <p className="text-base text-white/50">
          <Link href="/" className="text-sky-400 underline underline-offset-4">AetherPulse</Link>
          {" / "}
          <span className="text-white/70">Features</span>
        </p>

        <h1 className="text-4xl font-bold mt-10 leading-tight">Everything AetherPulse can do</h1>
        <p className="text-xl text-white/70 mt-4 leading-relaxed">
          Free AI tools for students, parents and teachers in Pakistan. Tap any feature to see how it works, in English, Urdu and Roman Urdu.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10">
          {FEATURES.map((f: any) => (
            <Link
              key={f.slug}
              href={`/features/${f.slug}`}
              className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10"
            >
              <p className="text-3xl">{f.icon}</p>
              <h2 className="text-lg font-medium mt-3 leading-7 text-sky-400 underline underline-offset-4">
                {f.title || f.name}
              </h2>
              <p className="text-base text-white/60 mt-2 leading-7">
                {f.tagline || f.description || f.subtitle || ""}
              </p>
            </Link>
          ))}
        </div>

        <footer className="mt-14 border-t border-white/10 pt-5 flex gap-5 text-sm flex-wrap">
          <Link href="/" className="text-sky-400 underline underline-offset-4">Home</Link>
          <Link href="/about" className="text-sky-400 underline underline-offset-4">About</Link>
          <Link href="/contact" className="text-sky-400 underline underline-offset-4">Contact</Link>
          <Link href="/privacy" className="text-sky-400 underline underline-offset-4">Privacy</Link>
          <Link href="/terms" className="text-sky-400 underline underline-offset-4">Terms</Link>
        </footer>
      </div>
    </main>
  );
}
