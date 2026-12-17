// src/components/HighlightCam.tsx
"use client";
import { useState, useRef } from "react";

export default function HighlightCam(props: any) {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(false);
  const [result, setResult] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<any>(null);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setActive(true);
    } catch {
      setResult("Camera permission denied. Allow camera and try again.");
    }
  };

  const stop = () => {
    try { streamRef.current?.getTracks().forEach((t: any) => t.stop()); } catch {}
    setActive(false);
  };

  const highlight = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0);
    ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
    ctx.fillRect(0, canvas.height * 0.4, canvas.width, canvas.height * 0.2);
    const image = canvas.toDataURL("image/jpeg", 0.8);
    try { localStorage.setItem("aether_highlight_photo", image); } catch {}
    setResult("Highlighted photo saved. Ask about it in chat.");
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Highlight</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Highlight important lines in your book.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Highlight</p>
        <button onClick={() => { stop(); setShow(false); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="mt-2 bg-black rounded-xl overflow-hidden min-h-[180px] flex items-center justify-center">
        {active ? <video ref={videoRef} autoPlay playsInline className="w-full" /> : <p className="text-xs text-white/50 p-4">Camera is off.</p>}
      </div>
      <div className="flex gap-2 mt-2">
        {!active ? (
          <button onClick={start} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">Start Camera</button>
        ) : (
          <>
            <button onClick={highlight} className="flex-1 bg-yellow-500 text-black py-2.5 rounded-xl text-sm font-medium">Highlight</button>
            <button onClick={stop} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium">Stop</button>
          </>
        )}
      </div>
      {result && <p className="text-xs text-white/60 mt-2">{result}</p>}
    </div>
  );
}
