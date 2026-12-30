import Link from "next/link";

const FEATURES = [
  ["ai-tutor", "AI Tutor", "Learn any topic step by step, at your pace."],
  ["research", "Research", "Deep research with sources you can check."],
  ["black-hole", "Black Hole", "Drop a claim in. See what survives."],
  ["debate", "Debate", "Two sides argue. You decide who wins."],
  ["vision", "Vision", "Understand images, charts and documents."],
  ["voice", "Voice", "Talk to AetherPulse and hear it answer."],
  ["code", "Code", "Write, fix and explain code."],
  ["writing", "Writing", "Drafts, rewrites and sharper words."],
];

export default function FeaturesPage() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "48px 20px" }}>
      <h1 style={{ fontSize: 40, marginBottom: 8 }}>Features</h1>
      <p style={{ opacity: 0.7, marginBottom: 32 }}>
        Everything AetherPulse can do.
      </p>
      <div style={{ display: "grid", gap: 16 }}>
        {FEATURES.map(([slug, title, desc]) => (
          <Link
            key={slug}
            href={`/features/${slug}`}
            style={{
              border: "1px solid #333",
              borderRadius: 16,
              padding: 20,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <h2 style={{ margin: "0 0 6px" }}>{title}</h2>
            <p style={{ margin: 0, opacity: 0.7 }}>{desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
