// src/components/Podcast.tsx
"use client";
import { useState } from "react";

export default function Podcast(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [topic, setTopic] = useState(props?.topic || "");
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    try {
      const res = await fetch("/api/podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student }),
      });
      const data = await res.json();
      setScript(data.script || data.text || `Welcome! Today we learn ${t}. First, what is it? Then, one example. Then, why it matters.`);
    } catch {
      setScript(`Welcome! Today we learn ${topic}. First, what is it? Then, one example. Then, why it matters.`);
    }
    setLoading(false);
  };

  const speak = () => {
    if (!script) return;
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(script);
    u.lang = "en-US";
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Podcast</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Listen to the topic like a story.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Podcast</p>
        <button onClick={() => { window.speechSynthesis.cancel(); setShow(false); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Type topic - e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Creating..." : "Create"}</button>
      </div>
      {script && (
        <>
          <div className="mt-3 bg-black/30 rounded-xl p-3 whitespace-pre-wrap text-sm leading-relaxed">{script}</div>
          <button onClick={speak} className="w-full mt-3 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">{speaking ? "Stop Listening" : "Listen Now"}</button>
        </>
      )}
      {!script && <p className="text-xs text-white/50 mt-2">Type a topic and press Create.</p>}
    </div>
  );
}
