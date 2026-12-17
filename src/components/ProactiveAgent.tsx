// src/components/ProactiveAgent.tsx
"use client";
import { useState } from "react";

export default function ProactiveAgent(props: any) {
  const student = props?.student || "Student";
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const getSuggestion = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student }),
      });
      const data = await res.json();
      setSuggestion(data.suggestion || data.text || "Revise yesterday's topic for 10 minutes, then try 5 MCQs.");
    } catch {
      setSuggestion("Revise yesterday's topic for 10 minutes, then try 5 MCQs.");
    }
    setLoading(false);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Agent</p>
          <button onClick={() => { setShow(true); getSuggestion(); }} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Smart suggestion for today.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Agent</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      {loading ? (
        <p className="text-xs text-white/50 mt-3">Thinking...</p>
      ) : (
        <div className="mt-3 bg-black/30 rounded-xl p-3 text-sm leading-relaxed">{suggestion}</div>
      )}
      <button onClick={getSuggestion} disabled={loading} className="w-full mt-3 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">{loading ? "Thinking..." : "New Suggestion"}</button>
    </div>
  );
}
