// src/components/ScreenShare.tsx
"use client";
import { useState, useRef } from "react";

export default function ScreenShare(props: any) {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(false);
  const [result, setResult] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<any>(null);

  const start = async () => {
    try {
      const stream = await (navigator.mediaDevices as any).getDisplayMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setActive(true);
      setResult("Screen is sharing. Show your question in chat.");
    } catch {
      setResult("Screen share cancelled.");
    }
  };

  const stop = () => {
    try { streamRef.current?.getTracks().forEach((t: any) => t.stop()); } catch {}
    setActive(false);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Screen Share</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Share your screen to show a question.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Screen Share</p>
        <button onClick={() => { stop(); setShow(false); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="mt-2 bg-black rounded-xl overflow-hidden min-h-[160px] flex items-center justify-center">
        {active ? <video ref={videoRef} autoPlay playsInline className="w-full" /> : <p className="text-xs text-white/50 p-4">Screen is not sharing.</p>}
      </div>
      <div className="flex gap-2 mt-2">
        {!active ? (
          <button onClick={start} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">Start Sharing</button>
        ) : (
          <button onClick={stop} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium">Stop Sharing</button>
        )}
      </div>
      {result && <p className="text-xs text-white/60 mt-2">{result}</p>}
    </div>
  );
}
