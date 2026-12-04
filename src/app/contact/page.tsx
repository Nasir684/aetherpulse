"use client";

import { useState } from "react";
import Link from "next/link";

export default function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <main className="min-h-screen bg-[#080b12] px-6 py-16 text-white">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← Back to AetherPulse
        </Link>
        <h1 className="mt-6 text-4xl font-bold">Contact</h1>
        <p className="mt-3 text-slate-400">
          Questions about privacy, feedback, or a bug? Message Nasir Khan directly.
          This form opens your email app — we don&apos;t store your message on a server.
        </p>

        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/60 p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-400/20 text-lg font-bold text-cyan-300">
            NK
          </div>
          <div>
            <p className="font-semibold">Nasir Khan</p>
            <p className="text-sm text-slate-400">Founder, AetherPulse • WanaLab</p>
            <a href="mailto:Nasir@wanalab.org" className="text-sm text-cyan-300 hover:underline">
              Nasir@wanalab.org
            </a>
          </div>
        </div>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6">
            <p className="font-semibold text-emerald-300">Ready to send ✓</p>
            <p className="mt-1 text-sm text-slate-300">Your email app should have opened. If not, email directly at Nasir@wanalab.org</p>
          </div>
        ) : (
          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const name = String(data.get("name") || "").trim();
              const email = String(data.get("email") || "").trim();
              const message = String(data.get("message") || "").trim();
              const subject = encodeURIComponent(`Contact from ${name} - AetherPulse`);
              const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
              window.location.href = `mailto:Nasir@wanalab.org?subject=${subject}&body=${body}`;
              setSent(true);
            }}
          >
            <input
              name="name"
              required
              placeholder="Your name"
              className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
            />
            <input
              name="email"
              type="email"
              required
              placeholder="Your email"
              className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
            />
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Your message..."
              className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-400 py-3 font-semibold text-black hover:bg-cyan-300"
            >
              Send Message →
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          Or email directly: <a href="mailto:Nasir@wanalab.org" className="text-cyan-300">Nasir@wanalab.org</a>
        </p>
      </div>
    </main>
  );
}
