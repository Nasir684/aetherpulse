// src/components/StudyMission.tsx
"use client";
import { useState } from "react";

export default function StudyMission(props: any) {
  const [goal, setGoal] = useState("");
  const [step, setStep] = useState("");
  const [output, setOutput] = useState("");

  const ask = async (prompt: string) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt, prompt, galaxyId: props.galaxyId || "tutor", student: props.student, studentClass: props.studentClass, mode: "chat" }),
    });
    const data = await res.json();
    return data.text || data.reply || data.answer || data.error || "No reply.";
  };

  const run = async () => {
    if (!goal.trim() || step) return;
    let all = "";
    const steps: [string, string][] = [
      ["1/4 Explaining...", "Explain this topic simply for Class 7 with an example: " + goal],
      ["2/4 Making flashcards...", "Make 8 flashcards in Q and A format on: " + goal],
      ["3/4 Making quiz...", "Make 5 MCQ with answer key on: " + goal],
      ["4/4 Making summary...", "Make a one page revision summary with formulas and key points on: " + goal],
    ];
    for (const [label, prompt] of steps) {
      setStep(label);
      const part = await ask(prompt);
      all += "\n\n=== " + label.slice(4) + " ===\n" + part;
      setOutput(all);
    }
    setStep("");
    try {
      const items = JSON.parse(localStorage.getItem("aether_artifacts") || "[]");
      items.unshift({ id: Date.now(), type: "Mission", title: goal, body: all, date: new Date().toISOString() });
      localStorage.setItem("aether_artifacts", JSON.stringify(items));
    } catch {}
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Study Mission</p>
      <p className="text-xs text-white/50 mt-1">Give one goal. The AI will explain, make flashcards, a quiz and a summary. It will be saved in Artifacts.</p>
      <div className="flex gap-2 mt-3">
        <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Prepare Chapter 4 Fractions" className="flex-1 bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none min-w-0" />
        <button onClick={run} disabled={!!step} className="bg-violet-600 px-4 py-2.5 rounded-full text-sm font-medium shrink-0 disabled:opacity-50">{step || "Start"}</button>
      </div>
      {output && <p className="text-sm text-white/80 whitespace-pre-wrap bg-white/5 rounded-xl p-3 mt-3 max-h-96 overflow-y-auto">{output}</p>}
    </div>
  );
}
