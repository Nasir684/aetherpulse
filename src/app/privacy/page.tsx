import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy - AetherPulse",
  description:
    "How AetherPulse handles your data: chats and progress stay on your device, questions and photos are sent to our AI provider only to generate answers.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#080b12] text-white p-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-white/50">← Back to Home</Link>

        <h1 className="text-2xl font-bold mt-4">Privacy Policy</h1>
        <p className="text-sm text-white/50 mt-2">Last updated: December 23, 2026</p>

        <p className="text-sm text-white/70 mt-4 leading-relaxed">
          AetherPulse is an AI tutor and idea tool by Nasir Khan and WanaLab, Dera Ismail Khan, Pakistan.
          It is designed to work without an account. Most of your data stays on your own device.
        </p>

        <h2 className="text-base font-semibold mt-8">Data stored on your device</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Your galaxies, chat history, student name and class, weak topics, revision schedule, streaks,
          routines, memories and settings are stored in your browser on your device. We do not have a
          copy of this data on our servers. Clearing your browser data or using New Chat deletes it.
          Incognito Mode stops chat saving on the device.
        </p>

        <h2 className="text-base font-semibold mt-8">Data sent to our AI provider</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          When you press Send, your question text, recent messages in that chat for context, and any photo
          you attached are sent to our AI provider to generate the answer. Voice input is converted to
          text by your browser before sending. Student name and class may be included so answers match
          the student level. Do not send passwords, ID card numbers, or other sensitive personal
          information in questions or photos.
        </p>

        <h2 className="text-base font-semibold mt-8">Photos and camera</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Textbook and homework photos are only used to answer your question. Camera access is only used
          when you open Live Camera or attach a photo, and you can remove an attached photo before sending.
        </p>

        <h2 className="text-base font-semibold mt-8">WhatsApp sharing</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          If you tap Send to WhatsApp, the guide or report text is passed to WhatsApp on your device and
          you choose who receives it. Replies in WhatsApp are not sent to AetherPulse.
        </p>

        <h2 className="text-base font-semibold mt-8">Children and parents</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse Tutor is made for school students with parent or teacher guidance. Parent Help is
          made for parents. We do not knowingly collect personal data from children beyond the student
          name and class stored on the device by the user.
        </p>

        <h2 className="text-base font-semibold mt-8">What we do not collect</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          We do not require an account to use AetherPulse. We do not sell your personal data.
        </p>

        <h2 className="text-base font-semibold mt-8">Ads and cookies</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          We use Google AdSense to show ads and keep the tool free. Google may use cookies to show
          personalized ads based on your visits to this and other websites. You can learn more and
          control ad personalization at google.com/policies/technologies/ads.
        </p>

        <h2 className="text-base font-semibold mt-8">Contact</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Questions about this policy: use our <Link href="/contact" className="underline">Contact page</Link>.
        </p>

        <p className="text-[11px] text-white/40 mt-10">© 2026 Nasir Khan, WanaLab. All rights reserved.</p>
      </div>
    </div>
  );
}
