// src/components/LiveCamera.tsx
"use client";
import { useState, useRef, useEffect } from "react";

export default function LiveCamera(props: any) {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(false);
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<any>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    if (active && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [active, show]);

  useEffect(() => {
    if (!auto || !active) return;
    const t = setInterval(() => { explain(); }, 12000);
    return () => clearInterval(t);
  }, [auto, active]);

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
    setAuto(false);
    setActive(false);
  };

  const grabFrame = (): string | null => {
    if (!videoRef.current || !videoRef.current.videoWidth) return null;
    const canvas = document.createElement("canvas");
    const max = 1024;
    let w = videoRef.current.videoWidth;
    let h = videoRef.current.videoHeight;
    if (w > max) { h = (h * max) / w; w = max; }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.7);
  };

  const explain = async () => {
    if (busyRef.current) return;
    const image = grabFrame();
    if (!image) { setResult("Camera not ready yet. Wait 2 seconds."); return; }
    busyRef.current = true;
    setBusy(true);
    setResult("Looking at camera...");
    try {
      const question = "You are looking through a student's live camera. Explain what you see right now. If it is a book page or question, read it, explain it simply step by step, and solve it. If it is an object or scene, describe and teach about it. Keep it short and clear for Class 7.";
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          prompt: question,
          rawMessage: question,
          galaxyId: "tutor",
          student: props.student || "Student",
          studentClass: props.studentClass || "Class 7",
          mode: "chat",
          image,
        }),
      });
      const data = await res.json();
      setResult(data.text || data.reply || data.answer || data.error || "No reply.");
    } catch {
      setResult("AI API not connected yet.");
    }
    busyRef.current = false;
    setBusy(false);
  };

  const capture = () => {
    const image = grabFrame();
    if (!image) { setResult("Camera not ready yet. Wait 2 seconds."); return; }
    try { localStorage.setItem("aether_last_photo", image); } catch {}
    if (props.onCapture) props.onCapture(image);
    setResult("Photo attached to chat. Ask your question and press Send.");
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Live Camera</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Point camera at book. AI explains live, no photo needed.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Live Camera {auto && <span className="text-emerald-300 text-xs">● AUTO</span>}</p>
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
            <button onClick={explain} disabled={busy} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">{busy ? "Looking..." : "Explain Live"}</button>
            <button onClick={() => setAuto(!auto)} className={auto ? "flex-1 bg-emerald-600 py-2.5 rounded-xl text-sm font-medium" : "flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium"}>{auto ? "Auto ON" : "Auto OFF"}</button>
            <button onClick={stop} className="bg-white/10 px-3 py-2.5 rounded-xl text-sm font-medium">Stop</button>
          </>
        )}
      </div>
      {active && (
        <button onClick={capture} className="w-full mt-2 bg-white/5 py-2 rounded-xl text-xs text-white/60">Or capture photo to chat</button>
      )}
      {result && <p className="text-sm text-white/80 mt-3 whitespace-pre-wrap bg-white/5 rounded-xl p-3">{result}</p>}
    </div>
  );
}
