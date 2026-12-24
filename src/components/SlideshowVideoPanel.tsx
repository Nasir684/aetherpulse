"use client";

import { useState } from "react";
import { makeSlideshowVideo, textToSlides } from "@/lib/slideshowVideo";
import { speakInterruptible, stopSpeaking } from "@/lib/realtimeVoice";

export default function SlideshowVideoPanel({ lastAnswer }: { lastAnswer: string }) {
  const [title, setTitle] = useState("Aether Lesson");
  const [text, setText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const cleanAnswer = (lastAnswer || "").replace(/^Aether:\s*/, "").trim();

  const make = async () => {
    const source = text.trim() || cleanAnswer;
    if (!source) {
      setMsg("Ask Aether first, wait for answer, then open this panel.");
      return;
    }
    setBusy(true);
    setMsg("Making video... keep this tab open.");
    try {
      const slides = textToSlides(source, title || "Aether Lesson");
      speakInterruptible(source.slice(0, 900));
      const url = await makeSlideshowVideo(slides, 4);
      setVideoUrl(url);
      setMsg("Video ready. Voice plays live, downloaded WebM is silent in browser version.");
    } catch {
      setMsg("Video failed in this browser. Try Chrome.");
    }
    setBusy(false);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🎬 Slideshow Video</p>
        <p className="text-xs text-white/60">Leave text empty to use last Aether answer automatically.</p>
      </div>

      <div className="bg-black/30 rounded-xl p-3">
        <p className="text-[11px] font-bold text-emerald-300">Last Aether Answer</p>
        <p className="text-xs text-white/70 mt-1 line-clamp-4 whitespace-pre-wrap">
          {cleanAnswer || "No answer yet. Ask a question first."}
        </p>
        {cleanAnswer && (
          <button onClick={() => setText(cleanAnswer)} className="mt-2 text-[11px] bg-emerald-600 px-3 py-1.5 rounded-full font-bold">
            Use This Answer
          </button>
        )}
      </div>

      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video title" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional: paste your own text here. Do NOT type question here." rows={4} className="w-full bg-white/10 rounded-2xl px-3 py-2 text-xs outline-none" />

      <div className="flex gap-2 flex-wrap">
        <button onClick={make} disabled={busy} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold disabled:opacity-50">
          {busy ? "Making..." : "Make Video"}
        </button>
        <button onClick={() => setText("")} className="text-xs bg-white/10 px-4 py-2 rounded-full">Clear Text</button>
        <button onClick={stopSpeaking} className="text-xs bg-white/10 px-4 py-2 rounded-full">Stop Voice</button>
        {videoUrl && (
          <a href={videoUrl} download="aether-lesson.webm" className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold">
            Download Video
          </a>
        )}
      </div>

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}
      {videoUrl && <video src={videoUrl} controls className="w-full rounded-2xl bg-black" />}
    </div>
  );
}
