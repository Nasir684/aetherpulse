// src/components/CheckerButton.tsx
"use client";
import { useState } from "react";

export default function CheckerButton(props: any) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const check = async () => {
    if (!props?.text) return;
    setBusy(true);
    setResult("");
    const prompt = "You are a strict checker. Verify this tutor answer for mistakes, especially maths calculation. Reply only: CORRECT, or MISTAKE: then the corrected answer in short.\n\n" + props.text;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt, prompt, galaxyId: "tutor", mode: "chat" }),
      });
      const data = await res.json().catch(() => null);
      const text = data?.text || data?.reply || data?.answer || "";
      if (!res.ok || !text) {
        setResult("Check failed. Please try again.");
        return;
      }
      setResult(text.trim());
    } catch {
      setResult("Check failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const isCorrect = /^correct\b/i.test(result.trim());

  return (
    <span>
      <button onClick={check} disabled={busy} className="text-xs bg-white/10 px-2 py-1 rounded-full">{busy ? "Checking..." : "Check"}</button>
      {result && <span className={isCorrect ? "block text-xs text-emerald-300 mt-2" : "block text-xs text-amber-300 mt-2 whitespace-pre-wrap"}>{result}</span>}
    </span>
  );
}
