// src/components/ExperimentVideo.tsx
"use client";
import { useRef, useState } from "react";

export default function ExperimentVideo({ student, studentClass }: { student: string; studentClass: string }) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Extract 3 frames from video file: start, middle, end
  async function extractFrames(file: File): Promise<string[]> {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.src = url;
      video.muted = true;
      video.playsInline = true;
      const frames: string[] = [];
      video.onloadedmetadata = async () => {
        const times = [0.2, video.duration / 2, Math.max(video.duration - 0.5, 0.5)];
        for (const t of times) {
          await new Promise<void>((r) => {
            video.currentTime = Math.min(t, video.duration - 0.1);
            video.onseeked = () => {
              const canvas = document.createElement("canvas");
              canvas.width = 480; canvas.height = 270;
              const ctx = canvas.getContext("2d")!;
              ctx.drawImage(video, 0, 0, 480, 270);
              frames.push(canvas.toDataURL("image/jpeg", 0.7));
              r();
            };
          });
        }
        URL.revokeObjectURL(url);
        resolve(frames);
      };
      video.onerror = () => resolve([]);
    });
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(""); setResult(""); setLoading(true);
    setVideoUrl(URL.createObjectURL(file));
    const frames = await extractFrames(file);
    if (frames.length === 0) { setError("Video se frames nahi mile, dobara try karo"); setLoading(false); return; }

    const res = await fetch("/api/experiment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frames, student, studentClass }),
    });
    const data = await res.json();
    setLoading(false);
    if (!data.ok) { setError(data.error || "Fail ho gaya"); return; }
    setResult(data.text);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-medium">🔬 Experiment Video Explainer</p>
      <p className="text-[11px] text-white/50 mb-2">10-sec video banao: Vinegar + Soda, Magnet, Plant, Pani - Aether samjhayega kya hua</p>

      <input ref={fileRef} type="file" accept="video/*" capture="environment" onChange={onFile} className="hidden" />
      <button onClick={() => fileRef.current?.click()} disabled={loading} className="bg-amber-500 text-black px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">
        {loading ? "⏳ Dekh raha hoon..." : "📹 Video Upload / Record Karo"}
      </button>

      {videoUrl && <video src={videoUrl} controls className="w-full rounded-lg mt-2 max-h-[200px] bg-black" />}
      {loading && <p className="text-xs text-amber-300 mt-2">⏳ 3 frames bhej diye Gemini ko... Samajh raha hoon...</p>}
      {error && <p className="text-xs text-red-300 mt-2">❌ {error}</p>}

      {result && (
        <div className="mt-3 bg-[#0f1a12] border border-emerald-500/30 rounded-xl p-3">
          <p className="text-sm font-medium text-emerald-300">✅ Aether ne dekh liya!</p>
          <p className="text-xs text-white/90 mt-2 whitespace-pre-wrap leading-relaxed">{result}</p>
        </div>
      )}

      <p className="text-[10px] text-white/40 mt-2">Tip: Video achi roshni mein banao, experiment ko kareeb se dikhao. 10 sec kaafi hai.</p>
    </div>
  );
}
