// src/components/LiveCamera.tsx
"use client";
import { useState, useRef, useEffect } from "react";

export default function LiveCamera(props: any) {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(false);
  const [result, setResult] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<any>(null);

  useEffect(() => {
    if (active && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [active, show]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setResult("");
      setActive(true);
    } catch {
      setResult("Camera permission denied. Allow camera in browser settings and try again.");
    }
  };

  const stop = () => {
    try { streamRef.current?.getTracks().forEach((t: any) => t.stop()); } catch {}
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  };

  const capture = () => {
    if (!videoRef.current || !videoRef.current.videoWidth) {
      setResult("Camera not ready yet. Wait 2 seconds and capture again.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0);
    const image = canvas.toDataURL("image/jpeg", 0.8);
    setResult("Photo captured. Ask your question about this image in chat.");
    try { localStorage.setItem("aether_last_photo", image); } catch {}
    if (props.onCapture) props.onCapture(image);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Live Camera</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Point camera at book, capture, ask.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Live Camera</p>
        <button onClick={() => { stop(); setShow(false); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="mt-2 bg-black rounded-xl overflow-hidden min-h-[180px] flex items-center justify-center relative">
        <video ref={videoRef} autoPlay playsInline muted className={active ? "w-full" : "hidden"} />
        {!active && <p className="text-xs text-white/50 p-4">Camera is off.</p>}
      </div>
      <div className="flex gap-2 mt-2">
        {!active ? (
          <button onClick={start} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">Start Camera</button>
        ) : (
          <>
            <button onClick={capture} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">Capture</button>
            <button onClick={stop} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium">Stop</button>
          </>
        )}
      </div>
      {result && <p className="text-xs text-white/60 mt-2">{result}</p>}
    </div>
  );
}
