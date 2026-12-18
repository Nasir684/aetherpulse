// src/components/StudyPlan.tsx
"use client";
import { useState } from "react";

export default function StudyPlan(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [topic, setTopic] = useState(props?.topic || "");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    setError("");
    setPlan("");
    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student }),
      });
      const data = await res.json().catch(() => null);
      const text = data?.plan || data?.text || "";
      if (!res.ok || !text) {
        setError(data?.error || "Could not create study plan. Please try again.");
        return;
      }
      setPlan(text);
    } catch {
      setError("Could not create study plan. Please check internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Study Plan</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Day by day plan for this topic.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Study Plan</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Type topic - e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">
          {loading ? "Creating..." : "Create Plan"}
        </button>
      </div>

      {error && (
        <div className="mt-3 bg-red-600/20 border border-red-500/30 rounded-xl p-3 text-center">
          <p className="text-xs text-red-200">{error}</p>
          <button onClick={generate} disabled={loading} className="mt-2 bg-white/10 px-3 py-1.5 rounded-full text-xs disabled:opacity-50">Try Again</button>
        </div>
      )}

      {plan ? (
        <div className="mt-3 bg-black/30 rounded-xl p-3 whitespace-pre-wrap text-sm leading-relaxed">{plan}</div>
      ) : !error && (
        <p className="text-xs text-white/50 mt-2">{loading ? "Creating plan..." : "Type a topic and press Create Plan."}</p>
      )}
    </div>
  );
}
