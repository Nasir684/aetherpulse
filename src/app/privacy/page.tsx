import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl p-6 text-white">
      <Link href="/" className="text-sm text-slate-400">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Privacy Policy</h1>
      <p className="mt-4 text-sm text-slate-300">
        AetherPulse is an offline-first idea lab. Your ideas are stored in your browser by default.
      </p>
      <p className="mt-4 text-sm text-slate-300">
        AI synthesis is OFF by default. It only runs after you explicitly confirm in the modal. When you confirm, only the 2 parent idea texts you selected are sent to our AI provider to generate a child idea. No other data is sent.
      </p>
      <p className="mt-4 text-sm text-slate-300">
        We use Google AdSense to show ads. Google may use cookies to show personalized ads. You can learn more at google.com/policies/technologies/ads.
      </p>
      <p className="mt-4 text-sm text-slate-400">Contact: Nasir Khan — Nasir@wanalab.org</p>
    </main>
  );
}
