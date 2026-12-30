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
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "64px 20px" }}>
      <p style={{ letterSpacing: 3, fontSize: 12, opacity: 0.6 }}>FEATURES</p>
      <h1 style={{ fontSize: 44, margin: "8px 0" }}>Everything AetherPulse can do</h1>
      <p style={{ opacity: 0.7, marginBottom: 40 }}>
        Tap any feature to see how it works.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 16,
        }}
      >
        {FEATURES.map((f: any) => (
          <Link
            key={f.slug}
            href={`/features/${f.slug}`}
            style={{
              border: "1px solid #2a2a3a",
              borderRadius: 20,
              padding: 24,
              textDecoration: "none",
              color: "inherit",
              background: "rgba(255,255,255,0.03)",
            }}
          >
            <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>
              {f.title || f.name}
            </h2>
            <p style={{ margin: 0, opacity: 0.7, lineHeight: 1.5 }}>
              {f.tagline || f.description || f.subtitle || ""}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
