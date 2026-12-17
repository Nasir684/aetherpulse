// src/components/MCQExam.tsx
"use client";
import { useState } from "react";

type MCQ = { q: string; options: string[]; answer: number; explain?: string };

export default function MCQExam(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const topicProp = props?.topic || "";
  const [topic, setTopic] = useState(topicProp);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const generate = async () => {
    const t = topic.trim() || "Science";
    setLoading(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student, count: 5 }),
      });
      const data = await res.json();
      let list: MCQ[] = [];
      if (Array.isArray(data?.mcqs)) {
        list = data.mcqs.map((c: any) => ({
          q: c.q || c.question || "",
          options: Array.isArray(c.options) ? c.options : [],
          answer: typeof c.answer === "number" ? c.answer : 0,
          explain: c.explain || c.explanation || "",
        })).filter((c: MCQ) => c.q && c.options.length === 4);
      }
      // 👇 Agar /api/quiz alag naam se deta hai - quiz / questions
      if (!list.length && Array.isArray(data?.quiz)) {
        list = data.quiz.map((c: any) => ({
          q: c.q || c.question || "",
          options: Array.isArray(c.options) ? c.options : [],
          answer: typeof c.answer === "number" ? c.answer : 0,
          explain: c.explain || c.explanation || "",
        })).filter((c: MCQ) => c.q && c.options.length === 4);
      }
      if (!list.length && Array.isArray(data?.questions)) {
        list = data.questions.map((c: any) => ({
          q: c.q || c.question || "",
          options: Array.isArray(c.options) ? c.options : [],
          answer: typeof c.answer === "number" ? c.answer : 0,
          explain: c.explain || c.explanation || "",
        })).filter((c: MCQ) => c.q && c.options.length === 4);
      }
      if (!list.length) {
        list = [
          { q: `${t} ka main concept kya hai?`, options: ["Basic definition", "Galat concept", "Ulta concept", "Koi taluq nahi"], answer: 0, explain: "Basic definition hi sahi hai." },
          { q: `${t} ki example kaunsi hai?`, options: ["Galat example", "Sahi example", "Ulti example", "Koi nahi"], answer: 1, explain: "Rozana wali example sahi hai." },
          { q: `${t} kis kaam aata hai?`, options: ["Kisi kaam nahi", "Exam + Real life", "Sirf exam", "Sirf book"], answer: 1, explain: "Exam + Real life dono me kaam aata hai." },
          { q: `${t} ka rule kya hai?`, options: ["Rule A", "Rule B (Sahi)", "Rule C", "Rule D"], answer: 1, explain: "Rule B yaad rakho." },
          { q: `${t} ka 1 line summary?`, options: ["Galat summary", "Galat summary 2", "Sahi summary", "Galat summary 3"], answer: 2, explain: "Apne lafzon wali summary sahi hai." },
        ];
      }
      setMcqs(list);
      setIndex(0);
      setSelected(null);
      setScore(0);
      setDone(false);
    } catch {
      setMcqs([]);
    }
    setLoading(false);
  };

  const answer = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (mcqs[index].answer === i) setScore((s) => s + 1);
    else {
      setScore((s) => s - 0.25);
      // 👇 Weak Topics - Chhupa hua logic
      try {
        const old = JSON.parse(localStorage.getItem("aether_weak") || "[]");
        if (!old.includes(topic)) localStorage.setItem("aether_weak", JSON.stringify([...old, topic]));
      } catch {}
    }
  };

  const next = () => {
    if (index + 1 >= mcqs.length) setDone(true);
    else { setIndex((v) => v + 1); setSelected(null); }
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">📝 MCQ Exam - Board Style</p>
          <button onClick={() => setShow(true)} className="bg-emerald-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Sahi = +1, Galat = -0.25. 5 sawal, board style.</p>
      </div>
    );
  }

  const current = mcqs[index];

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">📝 MCQ Exam</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic - e.g. Light, Fractions" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-emerald-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Ban raha..." : "Start"}</button>
      </div>

      {mcqs.length > 0 && !done && current && (
        <div className="mt-3">
          <p className="text-[11px] text-white/50">Q {index + 1}/{mcqs.length} | Score: {score.toFixed(2)}</p>
          <p className="text-sm font-medium mt-1">{current.q}</p>
          <div className="space-y-2 mt-2">
            {current.options.map((opt, i) => (
              <button key={i} onClick={() => answer(i)} className={`w-full text-left p-3 rounded-xl text-sm ${selected === null ? "bg-black/30" : i === current.answer ? "bg-green-600" : selected === i ? "bg-red-600" : "bg-black/30"}`}>
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            ))}
          </div>
          {selected !== null && current.explain && <p className="text-xs mt-2 text-white/70">Explain: {current.explain}</p>}
          {selected !== null && <button onClick={next} className="mt-2 bg-white text-black px-3 py-2 rounded-full text-xs font-bold">{index + 1 >= mcqs.length ? "Finish" : "Next →"}</button>}
        </div>
      )}

      {done && (
        <div className="mt-3 bg-white text-black p-4 rounded-xl">
          <p className="font-bold">Result: {score.toFixed(2)} / {mcqs.length}</p>
          <p className="text-sm">{score >= 3 ? "🎉 Pass! Zabardast!" : "💪 Try Again - Flashcards se revise karo."}</p>
          <button onClick={generate} className="mt-2 bg-black text-white px-3 py-1 rounded-full text-xs">Retry</button>
        </div>
      )}

      {mcqs.length === 0 && <p className="text-xs text-white/50 mt-2">Topic likh kar Start dabao.</p>}
    </div>
  );
        }
