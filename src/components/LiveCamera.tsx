"use client";
import { useState, useRef, useEffect } from "react";
import { LEARNING_CAMERA_PROMPT, NORMAL_CAMERA_PROMPT } from "@/lib/learningMode";

export default function LiveCamera(props: any) {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(false);
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<any>(null);
  const busyRef = useRef(false);
  const lastHashRef = useRef<number[]>([]);
  const lastResultRef = useRef("");

  useEffect(() => {
    if (active && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [active, show]);

  // CONTINUITY: check every 4s, only answer if scene changed
  useEffect(() => {
    if (!auto || !active) return;
    explain(true); // run immediately, don't wait
    const t = setInterval(() => explain(true), 4000);
    return () => clearInterval(t);
  }, [auto, active]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, audio: false,
      });
      streamRef.current = stream;
      setResult(""); lastResultRef.current = ""; lastHashRef.current = [];
      setActive(true);
      setAuto(true); // auto continuity ON by default
    } catch {
      setResult("Camera permission denied. Allow camera in browser settings and try again.");
    }
  };

  const stop = () => {
    try { streamRef.current?.getTracks().forEach((t: any) => t.stop()); } catch {}
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setAuto(false); setActive(false);
  };

  const grabFrame = (): string | null => {
    if (!videoRef.current?.videoWidth) return null;
    const canvas = document.createElement("canvas");
    const max = 768;
    let w = videoRef.current.videoWidth, h = videoRef.current.videoHeight;
    if (w > max) { h = (h * max) / w; w = max; }
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.6);
  };

  // tiny 16x16 fingerprint to detect movement locally, free
  const sceneChanged = (): boolean => {
    if (!videoRef.current?.videoWidth) return false;
    const c = document.createElement("canvas"); c.width = 16; c.height = 16;
    const ctx = c.getContext("2d"); if (!ctx) return true;
    ctx.drawImage(videoRef.current, 0, 0, 16, 16);
    const d = ctx.getImageData(0, 0, 16, 16).data;
    const hash: number[] = [];
    for (let i = 0; i < d.length; i += 4) hash.push((d[i] + d[i+1] + d[i+2]) / 3);
    if (!lastHashRef.current.length) { lastHashRef.current = hash; return true; }
    let diff = 0;
    hash.forEach((v, i) => diff += Math.abs(v - lastHashRef.current[i]));
    diff /= hash.length;
    if (diff > 18) { lastHashRef.current = hash; return true; } // moved to new object
    return false;
  };

  const explain = async (fromAuto = false) => {
    if (busyRef.current) return;
    if (fromAuto && lastResultRef.current && !sceneChanged()) return; // same scene, stay silent
    const image = grabFrame();
    if (!image) { if (!fromAuto) setResult("Camera not ready yet. Wait 2 seconds."); return; }
    busyRef.current = true; setBusy(true);
    if (!lastResultRef.current) setResult("Looking at camera..."); // don't erase old answer
    try {
      const base = props.learning ? LEARNING_CAMERA_PROMPT : NORMAL_CAMERA_PROMPT;
      const question = lastResultRef.current
        ? `${base}\nPrevious thing you described: "${lastResultRef.current}"\nCamera moved. Describe ONLY the new thing now in 1-2 short sentences for a kid, then ask 1 question. Do not repeat previous.`
        : base;
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question, prompt: question, rawMessage: question,
          galaxyId: "tutor", student: props.student || "Student",
          studentClass: props.studentClass || "Class 7", mode: "chat", image,
        }),
      });
      const data = await res.json();
      const text = data.text || data.reply || data.answer || data.error || "No reply.";
      lastResultRef.current = text; setResult(text);
      props.onLiveResult?.(text); // optional: parent can speak it with TTS
    } catch { if (!fromAuto) setResult("AI API not connected yet."); }
    busyRef.current = false; setBusy(false);
  };

  const capture = () => {
    const image = grabFrame();
    if (!image) { setResult("Camera not ready yet. Wait 2 seconds."); return; }
    try { localStorage.setItem("aether_last_photo", image); } catch {}
    props.onCapture?.(image);
    setResult("Photo attached to chat. Ask your question and press Send.");
  };

  if (!show) return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Live Camera</p>
        <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
      </div>
      <p className="text-xs text-white/50 mt-1">Point camera at book. AI explains live, no photo needed.</p>
    </div>
  );

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Live Camera {auto && <span className="text-emerald-300 text-xs">● LIVE {busy ? "looking..." : "watching"}</span>}</p>
        <button onClick={() => { stop(); setShow(false); }} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="mt-2 bg-black rounded-xl overflow-hidden min-h-[180px] flex items-center justify-center relative">
        <video ref={videoRef} autoPlay playsInline muted className={active ? "w-full" : "hidden"} />
        {!active && <p className="text-xs text-white/50 p-4">Camera is off.</p>}
      </div>
      <div className="flex gap-2 mt-2">
        {!active ? (
          <button onClick={start} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium">Start Camera</button>
        ) : (<>
          <button onClick={() => { lastHashRef.current = []; explain(); }} disabled={busy} className="flex-1 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">{busy ? "Looking..." : "Explain Live"}</button>
          <button onClick={() => setAuto(!auto)} className={auto ? "flex-1 bg-emerald-600 py-2.5 rounded-xl text-sm font-medium" : "flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium"}>{auto ? "Auto ON" : "Auto OFF"}</button>
          <button onClick={stop} className="bg-white/10 px-3 py-2.5 rounded-xl text-sm font-medium">Stop</button>
        </>)}
      </div>
      {active && <button onClick={capture} className="w-full mt-2 bg-white/5 py-2 rounded-xl text-xs text-white/60">Or capture photo to chat</button>}
      {result && <p className="text-sm text-white/80 mt-3 whitespace-pre-wrap bg-white/5 rounded-xl p-3">{result}</p>}
    </div>
  );
}
