import Link from "next/link";

export const metadata = {
  title: "Terms of Use | AetherPulse",
  description: "Terms of Use for AetherPulse by Nasir Khan and WanaLab.",
};

export default function Terms() {
  return (
    <main className="min-h-screen bg-[#080b12] px-6 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← Back to AetherPulse
        </Link>
        <h1 className="mt-6 text-4xl font-bold">Terms of Use</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 4, 2026</p>

        <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-slate-300">
          <section>
            <h2 className="text-xl font-semibold text-white">1. What is AetherPulse?</h2>
            <p className="mt-2">AetherPulse is a private-by-default, offline-first idea workspace by Nasir Khan / WanaLab. Your ideas are stored locally in your browser. You control what you share.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">2. Your Content</h2>
            <p className="mt-2">You own your ideas. Ideas marked Private stay in your browser and are never sent to our servers. Ideas you mark Public are shared by you, at your choice.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">3. AI Synthesis</h2>
            <p className="mt-2">AI synthesis is OFF by default. It only runs after you explicitly confirm. When you confirm, only the 2 parent idea texts you selected are sent to our AI provider to generate 1 child idea. AI output is for inspiration only — always check facts before using it for business, health, or exams.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">4. Acceptable Use</h2>
            <p className="mt-2">Do not use AetherPulse to share illegal content, harass others, or attempt to harm the service. We may remove Public content that violates this.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">5. Ads</h2>
            <p className="mt-2">AetherPulse shows ads to keep the tool free. Ads are provided by third parties, including Google AdSense. We are not responsible for the content of ads.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">6. No Warranty</h2>
            <p className="mt-2">AetherPulse is provided &quot;as is&quot; for personal experimentation and idea exploration, without warranty of any kind.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">7. Changes</h2>
            <p className="mt-2">We may update these terms as the product evolves. Continued use after changes means you accept the updated terms.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">8. Contact</h2>
            <p className="mt-2">
              Questions about these terms? Contact Nasir Khan —{" "}
              <a href="mailto:Nasir@wanalab.org" className="text-cyan-300 underline">
                Nasir@wanalab.org
              </a>
            </p>
            <p className="mt-2">
              See also: <Link href="/contact" className="text-cyan-300 underline">Contact Page</Link> •{" "}
              <Link href="/privacy" className="text-cyan-300 underline">Privacy Policy</Link>
            </p>
          </section>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
          <p>AetherPulse by Nasir Khan — WanaLab</p>
          <a href="mailto:Nasir@wanalab.org" className="text-cyan-300 hover:underline">
            Nasir@wanalab.org
          </a>
        </div>
      </div>
    </main>
  );
}
