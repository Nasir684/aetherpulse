// src/components/VoiceQuiz.tsx
"use client";
import { useState, useRef } from "react";

export default function VoiceQuiz(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [topic, setTopic] = useState(props?.topic || "");
  const [question, setQuestion] = useState("");
  const [listening, setListening] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const recognitionRef = useRef<any>(null);

  const getQuestion = async () => {
    const t = topic.trim() || "Photosynthesis";
    setLoading(true);
    setFeedback("");
    setAnswer("");
    try {
      const res = await fetch("/api/voice-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: t, studentClass, student }),
      });
      const data = await res.json();
      setQuestion(data.question || data.q || `Explain ${t} in your own words.`);
    } catch {
      setQuestion(`Explain ${topic || "Photosynthesis"} in your own words.`);
    }
    setLoading(false);
  };

  const startListening = () => {
    const SR: any = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser. Type your answer."); return; }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setAnswer(text);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const stopListening = () => {
    try { recognitionRef.current?.stop(); } catch {}
    setListening(false);
  };

  const checkAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/check-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, topic, studentClass }),
      });
      const data = await res.json();
      setFeedback(data.feedback || data.result || "Good try. Say it once more with 1 example.");
    } catch {
      setFeedback("Good try. Say it once more with 1 example.");
    }
    setLoading(false);
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Voice Quiz</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Speak your answer. AI will check it.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Voice Quiz</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>

      <div className="flex gap-2 mt-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Type topic - e.g. Photosynthesis" className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
        <button onClick={getQuestion} disabled={loading} className="bg-violet-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Loading..." : "New Question"}</button>
      </div>

      {question && (
        <div className="mt-3 bg-black/30 rounded-xl p-3">
          <p className="text-sm">{question}</p>
        </div>
      )}

      <div className="flex gap-2 mt-3">
        {!listening ? (
          <button onClick={startListening} disabled={!question} className="flex-1 bg-red-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">Tap to Speak</button>
        ) : (
          <button onClick={stopListening} className="flex-1 bg-red-800 py-2.5 rounded-xl text-sm font-medium animate-pulse">Listening... Tap to Stop</button>
        )}
      </div>

      <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your answer will appear here. You can also type it." className="w-full mt-2 bg-black/30 rounded-xl p-3 text-sm outline-none min-h-[70px]" />

      <button onClick={checkAnswer} disabled={!answer.trim() || loading} className="w-full mt-2 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">{loading ? "Checking..." : "Check Answer"}</button>

      {feedback && (
        <div className="mt-3 bg-violet-600/20 border border-violet-500/30 rounded-xl p-3">
          <p className="text-sm">{feedback}</p>
        </div>
      )}
    </div>
  );
}
