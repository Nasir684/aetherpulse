import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About AetherPulse - Free AI Tutor for Students in Pakistan",
  description:
    "AetherPulse is a free AI tutor for students in Pakistan, homework help for parents, and an idea tool for creators. Built by Nasir Khan at WanaLab. Works in English, Urdu, Roman Urdu and Pashto.",
  alternates: {
    canonical: "https://aetherpulse.wanalab.org/about",
  },
};

const faqs = [
  {
    q: "What is AetherPulse?",
    a: "AetherPulse is a free AI tutor for school students in Pakistan, built by Nasir Khan at WanaLab. It teaches step by step with guiding questions instead of giving direct answers, accepts a photo of a textbook page, and works in English, Urdu, Roman Urdu and Pashto.",
  },
  {
    q: "Is AetherPulse free?",
    a: "Yes. AetherPulse is free to use. It shows ads to stay free, and ads do not affect answers.",
  },
  {
    q: "Do I need an account to use AetherPulse?",
    a: "No. You can open the AI Tutor and start asking questions without creating an account. Your chats and progress are stored on your own device.",
  },
  {
    q: "Which classes is AetherPulse for?",
    a: "AetherPulse is made for school students, roughly class 1 to class 10, and for parents who help with homework at home. It also has Pro tools for adults and creators.",
  },
  {
    q: "Which languages does AetherPulse support?",
    a: "English, Urdu, Roman Urdu and Pashto. If a student asks in Roman Urdu, AetherPulse replies in Roman Urdu. If they ask in English, it replies in English.",
  },
  {
    q: "How is AetherPulse different from ChatGPT?",
    a: "ChatGPT usually gives the final answer. In Learning Mode, AetherPulse asks guiding questions first, gives hints, and only concludes after the student has tried, so the student understands instead of copying. It also remembers weak topics and brings them back for revision.",
  },
  {
    q: "Can AetherPulse read a textbook photo?",
    a: "Yes. A student or parent can attach a photo of a textbook or homework page. AetherPulse reads it and teaches from it step by step.",
  },
  {
    q: "Is AetherPulse safe for children?",
    a: "AetherPulse is built for learning. It does not ask children for personal details, chats stay on the child's own device, and parents can use Parent Help to see weak topics and progress. See the Privacy Policy for details.",
  },
  {
    q: "Who built AetherPulse?",
    a: "Nasir Khan, a teacher and founder from Wana, South Waziristan, built AetherPulse at WanaLab in Pakistan. It is dedicated to his daughter and to every child who needs a patient home tutor.",
  },
];

const faqData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#080b12] text-white p-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-white/50">← Back to Home</Link>

        <h1 className="text-2xl font-bold mt-4">About AetherPulse</h1>
        <p className="text-sm text-white/70 mt-3 leading-relaxed">
          AetherPulse is a free AI tutor for students in Pakistan. It helps students learn, parents teach
          at home, and creators turn ideas into work. It is built for Pakistan first: simple language,
          English, Urdu, Roman Urdu and Pashto support, a photo of a textbook page instead of long typing,
          and tools that work on a basic mobile phone.
        </p>

        <h2 className="text-base font-semibold mt-8">AI Tutor for students</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          The <Link href="/galaxy/tutor" className="text-violet-300 underline">AI Tutor</Link> explains
          school topics step by step in English, Urdu, Roman Urdu or Pashto. Learning Mode gives hints and
          asks guiding questions instead of direct answers, so students understand instead of copying.
          Practice tools include flashcards, MCQ exams, voice quizzes, chapter help, study plans and a
          daily revision mission that remembers weak topics.
        </p>

        <h2 className="text-base font-semibold mt-8">Homework help for parents</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Many parents want to help but the textbook is in English. In{" "}
          <Link href="/galaxy/tutor?parent=1" className="text-emerald-300 underline">Parent Help</Link>,
          a parent sends a photo of the homework page and gets a simple guide: what to say to the child,
          a daily life example, questions to ask, common mistakes, and a 10 minute plan. Progress reports
          show weak topics and revision due, and can be shared on WhatsApp.
        </p>

        <h2 className="text-base font-semibold mt-8">Pro tools for adults and creators</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse Pro galaxies include research briefs, news briefs, content pipelines, business plans,
          CV and letter writing, meeting notes, code review, routines, and Idea Collision, where two ideas
          are combined to create a new one.
        </p>

        <h2 className="text-base font-semibold mt-8">Built by</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Nasir Khan, Founder and Creator of AetherPulse.
          <br />
          WanaLab, Dera Ismail Khan, Pakistan.
        </p>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse was built to help students, parents, shopkeepers and creators in Pakistan learn
          anything, turn ideas into business, and publish their own ideas. It is dedicated to his daughter
          and to all kids like her, so every child can have a kind, patient teacher at home.
        </p>

        <h2 className="text-base font-semibold mt-8">What we do with your data</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          When you ask a question or attach a photo, only that question or photo is sent to our AI provider
          to generate the answer. Your galaxies, chats, weak topics and progress are stored on your own
          device. See our <Link href="/privacy" className="underline">Privacy Policy</Link> for details.
        </p>

        <h2 className="text-base font-semibold mt-8">Ads</h2>
        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          AetherPulse shows ads to keep the tool free. Ads do not affect your answers or ideas.
        </p>

        <h2 className="text-base font-semibold mt-10">Frequently asked questions</h2>
        {faqs.map((f) => (
          <div key={f.q} className="mt-5">
            <h3 className="text-sm font-semibold">{f.q}</h3>
            <p className="text-sm text-white/70 mt-1 leading-relaxed">{f.a}</p>
          </div>
        ))}

        <div className="flex gap-2 mt-10 flex-wrap">
          <Link href="/galaxy/tutor" className="text-xs bg-violet-600 px-4 py-2 rounded-full font-medium">Open AI Tutor</Link>
          <Link href="/galaxy/tutor?parent=1" className="text-xs bg-emerald-600 px-4 py-2 rounded-full font-medium">Parent Homework Help</Link>
          <Link href="/contact" className="text-xs bg-white/10 px-4 py-2 rounded-full">Contact</Link>
        </div>

        <p className="text-[11px] text-white/40 mt-10">© 2027 Nasir Khan, WanaLab. All rights reserved.</p>
      </div>
    </div>
    );
}
