import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | AetherPulse",
  description: "Privacy Policy for AetherPulse by Nasir Khan and WanaLab. AI synthesis is OFF by default.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl p-6 text-white">
      <Link href="/" className="text-sm text-slate-400">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: December 4, 2026</p>

      <p className="mt-4 text-sm text-slate-300">
        AetherPulse is an offline-first idea lab by Nasir Khan and WanaLab. Your ideas are stored in your browser by default.
      </p>

      <h2 className="mt-6 text-lg font-semibold">AI Synthesis</h2>
      <p className="mt-2 text-sm text-slate-300">
        AI synthesis is OFF by default. It only runs after you explicitly confirm in the modal. When you confirm, only the 2 parent idea texts you selected are sent to our AI provider to generate a child idea. No other data is sent.
      </p>
      <p className="mt-2 text-sm text-slate-300">
        We do not send your name, email, or other personal data for synthesis.
      </p>

      <h2 className="mt-6 text-lg font-semibold">What We Do Not Collect</h2>
      <p className="mt-2 text-sm text-slate-300">
        We do not require you to create an account to browse ideas. We do not sell your personal data.
      </p>

      <h2 className="mt-6 text-lg font-semibold">Ads</h2>
      <p className="mt-2 text-sm text-slate-300">
        We use Google AdSense to show ads. Google may use cookies to show personalized ads. You can learn more at google.com/policies/technologies/ads.
      </p>

      <h2 className="mt-6 text-lg font-semibold">Contact</h2>
      <p className="mt-2 text-sm text-slate-300">
        Contact: Nasir Khan — <a href="mailto:Nasir@wanalab.org" className="text-cyan-300 hover:underline">Nasir@wanalab.org</a>
      </p>
      <p className="mt-1 text-sm text-slate-400">WanaLab, Dera Ismail Khan, Pakistan</p>

      <p className="mt-8 text-xs text-slate-500">
        © 2026 Nasir Khan — WanaLab. All rights reserved.
      </p>
    </main>
  );
}
