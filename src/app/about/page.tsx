export const metadata = {
  title: "About | AetherPulse",
  description: "What is AetherPulse? Combine two ideas to create a new one.",
};

export default function AboutPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px" }}>
      <h1>About AetherPulse</h1>
      <p>
        <b>AetherPulse</b> is a simple idea tool: pick any two ideas, combine them,
        and get a new idea.
      </p>

      <h2>How it works</h2>
      <ol>
        <li>Browse ideas</li>
        <li>Pick 2 parents on /synthesize</li>
        <li>Confirm AI consent</li>
        <li>Get 1 child idea</li>
      </ol>

      <h2>What we do with your data</h2>
      <p>
        When you use AI synthesis, we send only the 2 parent idea texts to our
        AI provider to generate 1 child idea. We do not send your name, email,
        or other personal data for synthesis.
      </p>

      <h2>Ads</h2>
      <p>
        AetherPulse shows ads to keep the tool free. Ads do not affect your ideas.
      </p>

      <p>
        <a href="/">← Back to Home</a> |{" "}
        <a href="/synthesize">Try Synthesize →</a>
      </p>
    </main>
  );
}
