// src/components/VoiceQuiz.tsx
"use client";
import { useState } from "react";

export default function VoiceQuiz(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const topicProp = props?.topic || "";
  const [topic, setTopic] = useState(topicProp);
  const [questions, setQuestions] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [listening, setListening] = useState(false);
  const [lastAnswer, setLastAnswer] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const speak = (text: string) => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      window.speechSynthesis.speak(u);
    } catch {}
  };

  const generate = async () => {
    const t = topic.trim() || "Science";
    setLoading(true);
    try {
      const res = await fetch("/api/voice-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student, count: 5 }),
      });
      const data = await res.json();
      let list: string[] = [];
      if (Array.isArray(data?.questions)) {
        list = data.questions.map((q: any) => typeof q === "string" ? q : q.q || q.question || "").filter(Boolean);
      }
      if (!list.length) {
        list = [
          `${t} ki definition kya hai?`,
          `${t} ki 1 misaal batao?`,
          `${t} kyun important hai?`,
          `${t} ka rule kya hai?`,
          `${t} ko 1 line me samjhao?`,
        ];
      }
      setQuestions(list);
      setIndex(0);
      setScore(0);
      setDone(false);
      setLastAnswer("");
      speak(list[0]);
    } catch {
      const fallback = [`${topic} ki definition kya hai?`];
      setQuestions(fallback);
      setIndex(0);
      setScore(0);
      setDone(false);
    }
    setLoading(false);
  };

  const listen = () => {
    const Rec = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!Rec) { alert("Voice not supported. Chrome use karo."); return; }
    const rec = new Rec();
    rec.lang = "en-US";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setLastAnswer(text);
    };
    rec.start();
  };

  const mark = (correct: boolean) => {
    if (correct) setScore((s) => s + 1);
    if (index + 1 >= questions.length) {
      setDone(true);
    } else {
      const next = index + 1;
      setIndex(next);
      setLastAnswer("");
      speak(questions[next]);
    }
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">🎤 Voice Quiz - Bol Kar Jawab</p>
          <button onClick={() => setShow(true)} className="bg-pink-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Aether bol kar sawal poochega. Tum bol kar jawab doge.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">🎤 Voice Quiz</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic - e.g. Fractions" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={generate} disabled={loading} className="bg-pink-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Ban raha..." : "Start"}</button>
      </div>

      {questions.length > 0 && !done && (
        <div className="mt-3">
          <p className="text-[11px] text-white/50">Q {index + 1}/{questions.length} | Score: {score}</p>
          <p className="text-sm font-medium mt-1">{questions[index]}</p>
          <div className="flex gap-2 mt-2 flex-wrap">
            <button onClick={() => speak(questions[index])} className="bg-white/10 px-3 py-2 rounded-lg text-xs">🔊 Repeat Q</button>
            <button onClick={listen} className={`px-3 py-2 rounded-lg text-xs ${listening ? "bg-red-600" : "bg-pink-600"}`}>{listening ? "Listening..." : "🎙️ Speak Answer"}</button>
          </div>
          {lastAnswer && <p className="text-xs mt-2 bg-black/30 p-2 rounded-lg">You said: {lastAnswer}</p>}
          {lastAnswer && (
            <div className="flex gap-2 mt-2">
              <button onClick={() => mark(true)} className="bg-green-600 px-3 py-2 rounded-lg text-xs">✓ Correct</button>
              <button onClick={() => mark(false)} className="bg-red-600 px-3 py-2 rounded-lg text-xs">✗ Wrong</button>
            </div>
          )}
          <p className="text-[11px] text-white/50 mt-2">Tip: Pause karke dobara sun sakte ho - Resume supported.</p>
        </div>
      )}

      {done && (
        <div className="mt-3 bg-white text-black p-4 rounded-xl">
          <p className="font-bold">Voice Quiz Done: {score} / {questions.length}</p>
          <p className="text-sm">{score >= 3 ? "🎉 Great speaking!" : "💪 Practice again!"}</p>
          <button onClick={generate} className="mt-2 bg-black text-white px-3 py-1 rounded-full text-xs">Retry</button>
        </div>
      )}

      {questions.length === 0 && <p className="text-xs text-white/50 mt-2">Topic likh kar Start dabao. Aether bol kar sawal poochega.</p>}
    </div>
  );
}
