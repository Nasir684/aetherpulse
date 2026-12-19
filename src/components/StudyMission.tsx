// src/components/StudyMission.tsx
"use client";
import { useState } from "react";
import { scheduleRevision } from "@/lib/automation";

type Section = { title: string; body: string };

export default function StudyMission(props: any) {
  const [goal, setGoal] = useState("");
  const [step, setStep] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [openCards, setOpenCards] = useState<Record<number, boolean>>({});
  const [showKey, setShowKey] = useState(false);

  const ask = async (prompt: string) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt, prompt, galaxyId: props.galaxyId || "tutor", student: props.student, studentClass: props.studentClass, mode: "chat" }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data.text || data.reply || data.answer || "No reply.";
  };

  const run = async () => {
    if (!goal.trim() || step) return;
    const cls = props.studentClass ? "Class " + props.studentClass : "school";
    setSections([]);
    setOpenCards({});
    setShowKey(false);

    const steps: [string, string, string][] = [
      ["1/4 Explaining...", "Explanation", "Explain this topic simply for " + cls + " with an example: " + goal],
      ["2/4 Making flashcards...", "Flashcards", "Make exactly 8 flashcards on: " + goal + ". Use ONLY this format for each card, nothing else:\nQ: question\nA: answer"],
      ["3/4 Making quiz...", "Quiz", "Make 5 MCQ on: " + goal + ". Write questions with options A B C D. After all questions write a line containing only ---ANSWER KEY--- then the answers like 1-B, 2-A. Do not put answers inside questions."],
      ["4/4 Making summary...", "Summary", "Make a one page revision summary with formulas and key points on: " + goal],
    ];

    const done: Section[] = [];
    for (const [label, title, basePrompt] of steps) {
      setStep(label);
      const context = done.length
        ? "\n\nBase this ONLY on the following already taught material. Do not introduce new subtopics:\n" + done[0].body.slice(0, 4000)
        : "";
      try {
        const part = await ask(basePrompt + context);
        done.push({ title, body: part });
      } catch {
        done.push({ title, body: "Failed to load this part. Check internet and run mission again." });
      }
      setSections([...done]);
    }
    setStep("");

    try {
      const all = done.map((s) => "\n\n=== " + s.title + " ===\n" + s.body).join("");
      const items = JSON.parse(localStorage.getItem("aether_artifacts") || "[]");
      items.unshift({ id: Date.now(), type: "Mission", title: goal, body: all, date: new Date().toISOString() });
      localStorage.setItem("aether_artifacts", JSON.stringify(items.slice(0, 30)));
      scheduleRevision(goal);
    } catch {}
  };

  const cards = (body: string) => {
    const pairs: { q: string; a: string }[] = [];
    const re = /Q:\s*([\s\S]*?)\nA:\s*([\s\S]*?)(?=\nQ:|$)/g;
    let m;
    while ((m = re.exec(body)) !== null) pairs.push({ q: m[1].trim(), a: m[2].trim() });
    return pairs;
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Study Mission</p>
      <p className="text-xs text-white/50 mt-1">Give one goal. The AI will explain, make flashcards, a quiz and a summary. It will be saved in Artifacts.</p>
      <div className="flex gap-2 mt-3">
        <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Prepare Chapter 4 Fractions" className="flex-1 bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none min-w-0" />
        <button onClick={run} disabled={!!step} className="bg-violet-600 px-4 py-2.5 rounded-full text-sm font-medium shrink-0 disabled:opacity-50">{step || "Start"}</button>
      </div>

      {sections.map((s) => (
        <div key={s.title} className="bg-white/5 rounded-xl p-3 mt-3">
          <p className="text-sm font-bold text-violet-300">{s.title}</p>

          {s.title === "Flashcards" && cards(s.body).length > 0 ? (
            <div className="space-y-2 mt-2">
              {cards(s.body).map((c, i) => (
                <button key={i} onClick={() => setOpenCards({ ...openCards, [i]: !openCards[i] })} className="w-full text-left bg-white/10 rounded-xl p-3">
                  <p className="text-sm">{c.q}</p>
                  {openCards[i]
                    ? <p className="text-sm text-emerald-300 mt-2">{c.a}</p>
                    : <p className="text-[11px] text-white/40 mt-2">Think first, then tap to reveal answer</p>}
                </button>
              ))}
            </div>
          ) : s.title === "Quiz" ? (
            <div className="mt-2">
              <p className="text-sm text-white/80 whitespace-pre-wrap">{s.body.split("---ANSWER KEY---")[0].trim()}</p>
              {s.body.includes("---ANSWER KEY---") && (
                showKey
                  ? <p className="text-sm text-emerald-300 whitespace-pre-wrap mt-3">{s.body.split("---ANSWER KEY---")[1].trim()}</p>
                  : <button onClick={() => setShowKey(true)} className="bg-emerald-600 px-4 py-2 rounded-full text-xs font-medium mt-3">I finished, show answer key</button>
              )}
            </div>
          ) : (
            <p className="text-sm text-white/80 whitespace-pre-wrap mt-2">{s.body}</p>
          )}
        </div>
      ))}
    </div>
  );
}
