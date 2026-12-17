// src/components/VisualMemory.tsx
"use client";
import { useState } from "react";

export default function VisualMemory(props: any) {
  const [topic, setTopic] = useState(props?.topic || "");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    try {
      const res = await fetch("/api/visual-memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t }),
      });
      const data = await res.json();
      setImageUrl(data.imageUrl || data.url || `https://image.pollinations.ai/prompt/${encodeURIComponent("Simple educational diagram for kids: " + t)}?width=512&height=512&nologo=true`);
    } catch {
      setImageUrl(`https://image.pollinations.ai/prompt/${encodeURIComponent("Simple educational diagram for kids: " + topic)}?width=512&height=512&nologo=true`);
    }
    setLoading(false);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Visual Memory</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">See a picture to remember the topic.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Visual Memory</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Type topic - e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Creating..." : "Create Image"}</button>
      </div>
      {imageUrl ? (
        <img src={imageUrl} alt={topic} className="w-full mt-3 rounded-xl" />
      ) : (
        <p className="text-xs text-white/50 mt-2">Type a topic and press Create Image.</p>
      )}
    </div>
  );
}
