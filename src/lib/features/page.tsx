import type { Metadata } from "next";
import Link from "next/link";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = {
  title: "All Features | AetherPulse AI Tutor and Truth Mode",
  description: "AI Tutor, Black Hole Truth Mode, Flashcards, MCQ Exams, Voice Quiz, Parent Help, Deep Search, Memory and more. Free AI for students and parents in Pakistan.",
  alternates: { canonical: "https://aetherpulse.wanalab.org/features" },
};

export default function FeaturesPage() {
  const groups = [
    { id: "student", label: "For Students" },
    { id: "parent", label: "For Parents" },
    { id: "pro", label: "Pro and Truth Mode" },
  ] as const;

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Link href="/" className="text-sm text-white/50">← AetherPulse</Link>
        <h1 className="text-3xl font-bold mt-6">All Features</h1>
        <p className="text-white/70 mt-3">Free AI tutor for students, homework help for parents, and Black Hole Truth Mode for checking any claim. In English, Urdu and Roman Urdu.</p>

        {groups.map((g) => (
          <section key={g.id} className="mt-10">
            <h2 className="text-lg font-semibold">{g.label}</h2>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {FEATURES.filter((f) => f.audience === g.id).map((f) => (
                <Link key={f.slug} href={`/features/${f.slug}`} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10">
                  <p className="text-2xl">{f.icon}</p>
                  <p className="text-sm font-medium mt-2">{f.title}</p>
                  <p className="text-xs text-white/50 mt-1">{f.tagline}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <footer className="mt-12 border-t border-white/10 pt-4 flex gap-4 text-xs text-white/50 flex-wrap">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </footer>
      </div>
    </main>
  );
}
