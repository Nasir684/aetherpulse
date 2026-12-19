"use client";
import { useState } from "react";
import { logActivity } from "@/lib/activity";

type Q = { q: string; options: string[]; answer: number; explain?: string };

export default function MCQExam(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const topicProp = props?.topic || "";
  const [topic, setTopic] = useState(topicProp);
  const [questions, setQuestions] = useState<Q[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    setSubmitted(false);
    setError("");
    setQuestions([]);
    setAnswers([]);
    try {
      const res = await fetch("/api/mcq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student, count: 5 }),
      });
      const data = await res.json().catch(() => null);

      let list: Q[] = [];
      if (Array.isArray(data?.questions)) {
        list = data.questions
          .map((x: any) => ({
            q: x.q || x.question || "",
            options: x.options || x.choices || [],
            answer: x.answer ?? x.correctIndex ?? 0,
            explain: x.explain || x.explanation || "",
          }))
          .filter((x: Q) => x.q && x.options.length >= 2);
      }

      if (!res.ok || !list.length) {
        setError(data?.error || "Could not create questions. Please try again.");
        return;
      }

      setQuestions(list);
      setAnswers(new Array(list.length).fill(-1));
    } catch {
      setError("Could not create questions. Please check internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  const allAnswered = questions.length > 0 && answers.every((a) => a !== -1);

  const submitExam = () => {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    logActivity({
      type: "MCQ Exam",
      topic: topic.trim() || "Photosynthesis",
      score,
      total: questions.length,
      detail: `Answered ${questions.length} MCQ questions.`,
    });
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">MCQ Exam</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">5 questions. Test yourself.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">MCQ Exam</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>

      <div className="flex gap-2 mt-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Type topic - e.g. Photosynthesis"
          className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none"
        />
        <button onClick={generate} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">
          {loading ? "Creating..." : "Create"}
        </button>
      </div>

      {error && (
        <div className="mt-3 bg-red-600/20 border border-red-500/30 rounded-xl p-3 text-center">
          <p className="text-xs text-red-200">{error}</p>
          <button onClick={generate} disabled={loading} className="mt-2 bg-white/10 px-3 py-1.5 rounded-full text-xs disabled:opacity-50">
            Try Again
          </button>
        </div>
      )}

      {questions.length > 0 && (
        <div className="mt-3 space-y-3">
          {questions.map((q, qi) => (
            <div key={qi} className="bg-black/30 rounded-xl p-3">
              <p className="text-sm">{qi + 1}. {q.q}</p>
              <div className="mt-2 space-y-1.5">
                {q.options.map((opt, oi) => {
                  const isSelected = answers[qi] === oi;
                  const isCorrect = submitted && oi === q.answer;
                  const isWrong = submitted && isSelected && oi !== q.answer;
                  return (
                    <button
                      key={oi}
                      disabled={submitted}
                      onClick={() => {
                        const next = [...answers];
                        next[qi] = oi;
                        setAnswers(next);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs ${isCorrect ? "bg-green-600/30 border border-green-500" : isWrong ? "bg-red-600/30 border border-red-500" : isSelected ? "bg-violet-600/40 border border-violet-500" : "bg-white/5 border border-white/10"}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && q.explain && (
                <p className="text-[11px] text-white/60 mt-2">Explanation: {q.explain}</p>
              )}
            </div>
          ))}

          {!submitted ? (
            <>
              {!allAnswered && (
                <p className="text-[11px] text-white/50 text-center">Answer all questions to submit.</p>
              )}
              <button
                onClick={submitExam}
                disabled={!allAnswered}
                className="w-full bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40"
              >
                Submit
              </button>
            </>
          ) : (
            <div className="bg-violet-600/20 border border-violet-500/30 rounded-xl p-3 text-center">
              <p className="text-sm font-medium">Score: {score} / {questions.length}</p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setAnswers(new Array(questions.length).fill(-1));
                }}
                className="mt-2 bg-white/10 px-3 py-1.5 rounded-full text-xs"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}

      {questions.length === 0 && !error && !loading && (
        <p className="text-xs text-white/50 mt-2">Type a topic and press Create.</p>
      )}
      {loading && <p className="text-xs text-white/50 mt-2">Creating questions...</p>}
    </div>
  );
}
