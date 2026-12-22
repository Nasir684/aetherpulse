import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use - AetherPulse",
  description:
    "Terms for using AetherPulse AI Tutor, Parent Help and Pro tools. AI answers can be wrong, always check important facts.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#080b12] text-white p-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-white/50">← Back to Home</Link>

        <h1 className="text-2xl font-bold mt-4">Terms of Use</h1>
        <p className="text-sm text-white/50 mt-2">Last updated: December 23, 2026</p>

        <h2 className="text-base font-semibold mt-8">1. What is AetherPulse?</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse is an AI tutor, parent homework help tool and idea workspace by Nasir Khan and
          WanaLab, Dera Ismail Khan, Pakistan. Your galaxies, chats and progress are stored locally in
          your browser. You control what you share.
        </p>

        <h2 className="text-base font-semibold mt-8">2. Your content</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          You own your questions, ideas and content. Content stored on your device stays there unless you
          send it for an AI answer or share it yourself, for example on WhatsApp. Only upload photos and
          text that you have the right to use.
        </p>

        <h2 className="text-base font-semibold mt-8">3. AI answers</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          When you press Send, your question, recent chat context and any attached photo are sent to our
          AI provider to generate an answer. AI output can be wrong or incomplete. Always check important
          facts, exam answers, medical, legal and financial information from a trusted source. AetherPulse
          is a learning help, not a replacement for a teacher, doctor, lawyer or other professional.
        </p>

        <h2 className="text-base font-semibold mt-8">4. Students and parents</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Tutor is made for school students with parent or teacher guidance. Use it to understand and
          practice, not to cheat in exams. Parents are responsible for how they use Parent Help guides
          with their children.
        </p>

        <h2 className="text-base font-semibold mt-8">5. Fair use</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Do not use AetherPulse for illegal activity, harassment, spam, cheating services, or to generate
          harmful content. Do not try to break, overload or misuse the service or its AI limits. We may
          limit or stop access for misuse.
        </p>

        <h2 className="text-base font-semibold mt-8">6. Ads and free service</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse is free and supported by ads, including Google AdSense. Features, limits and
          availability may change at any time. The service is provided as is, without guarantees that it
          will always be available or error free.
        </p>

        <h2 className="text-base font-semibold mt-8">7. Privacy</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          How data is handled is explained in our{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>

        <h2 className="text-base font-semibold mt-8">8. Changes and contact</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          These terms may be updated as features change. Continued use means you accept the updated terms.
          Questions: use our <Link href="/contact" className="underline">Contact page</Link>.
        </p>

        <p className="text-[11px] text-white/40 mt-10">© 2026 Nasir Khan, WanaLab. All rights reserved.</p>
      </div>
    </div>
  );
}
