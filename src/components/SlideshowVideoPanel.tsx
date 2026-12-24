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

  const make = async () => {
    const source = text.trim() || lastAnswer;
    if (!source) {
      setMsg("Ask Aether first, or paste text.");
      return;
    }
    setBusy(true);
    setMsg("Making video... keep this tab open.");
    try {
      const slides = textToSlides(source, title || "Aether Lesson");
      speakInterruptible(source.slice(0, 900));
      const url = await makeSlideshowVideo(slides, 3);
      setVideoUrl(url);
      setMsg("Video ready. Note: voice plays live, downloaded WebM is silent in browser version.");
    } catch {
      setMsg("Video failed in this browser. Try Chrome.");
    }
    setBusy(false);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🎬 Slideshow Video</p>
        <p className="text-xs text-white/60">Turn last answer into a lesson video, free in browser.</p>
      </div>

      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video title" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional: paste text, or leave empty to use last Aether answer" rows={4} className="w-full bg-white/10 rounded-2xl px-3 py-2 text-xs outline-none" />

      <div className="flex gap-2 flex-wrap">
        <button onClick={make} disabled={busy} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold disabled:opacity-50">
          {busy ? "Making..." : "Make Video"}
        </button>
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
