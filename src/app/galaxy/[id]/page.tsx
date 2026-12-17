"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import TeachMode from "@/components/TeachMode";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const isTutor = id === "tutor";
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);

  // Tutor Mode
  const [level, setLevel] = useState(1);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [boardExam, setBoardExam] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [myMemory, setMyMemory] = useState("");

  const getLevelLabel = () => {
    if (level <= 2) return "Class 1-5";
    if (level <= 4) return "Class 6-8";
    if (level <= 6) return "Class 9-10";
    return "Class 11-12";
  };

  const send = () => {
    if (!msg.trim()) return;
    setMessages((prev) => [...prev, msg]);
    setMsg("");
    if (isTutor) {
      const next = correctStreak + 1;
      if (next >= 3) {
        setLevel((l) => l + 1);
        setCorrectStreak(0);
      } else {
        setCorrectStreak(next);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-white/50">
          ← Back
        </Link>
        <h1 className="text-xl font-bold mt-2">Galaxy: {id}</h1>
        <p className="text-xs text-white/60">Ask anything.</p>

        {isTutor && (
          <div className="flex gap-2 mt-2 flex-wrap">
            <span className="text-[11px] bg-violet-600/30 border border-violet-400/40 px-2 py-1 rounded-full">
              🧠 {getLevelLabel()} - Level {level}
            </span>
            <span className="text-[11px] bg-amber-500/20 border border-amber-400/40 px-2 py-1 rounded-full">
              ⭐ Streak: {correctStreak}/3 to Level Up
            </span>
            {boardExam && (
              <span className="text-[11px] bg-red-600/30 border border-red-400/40 px-2 py-1 rounded-full">
                📝 Board Exam Mode ON
              </span>
            )}
            <button
              onClick={() => setBoardExam(!boardExam)}
              className="text-[11px] bg-white/10 px-2 py-1 rounded-full"
            >
              📝 Board Exam: {boardExam ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setShowMemory(!showMemory)}
              className="text-[11px] bg-white/10 px-2 py-1 rounded-full"
            >
              💭 My Memory: {myMemory ? myMemory.split("|").length + " facts" : "Empty"}
            </button>
            <button
              onClick={() => setTeach(true)}
              className="text-[11px] bg-white/10 px-2 py-1 rounded-full"
            >
              🎓 Teach Me
            </button>
          </div>
        )}

        {isTutor && showMemory && (
          <div className="mt-2 bg-white/5 p-3 rounded-xl">
            <p className="text-xs text-white/60">My Memory (separate facts with | )</p>
            <input
              value={myMemory}
              onChange={(e) => setMyMemory(e.target.value)}
              placeholder="e.g. My name is Nasir | I am in Class 10"
              className="w-full mt-1 bg-white/10 rounded-lg px-3 py-2 text-sm outline-none"
            />
          </div>
        )}

        <div className="mt-4 space-y-2 min-h-[300px]">
          {messages.length === 0 && (
            <p className="text-white/40 text-sm">No messages yet. Type below.</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className="bg-white/10 p-3 rounded-xl text-sm">
              {m}
            </div>
          ))}
        </div>

        <div className="flex gap-2 items-center mt-4">
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            placeholder="Ask anything..."
            className="flex-1 bg-white/10 rounded-full px-4 py-3 text-sm outline-none"
          />
          <button
            onClick={send}
            className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold"
          >
            Send
          </button>
        </div>

        {teach && (
          <TeachMode
            steps={[
              { id: "ask-box", title: "Ask Anything", text: "Type your question here", speak: "Type your question here" },
              { id: "mic-btn", title: "Speak", text: "Tap mic to speak", speak: "Tap mic to speak" },
            ]}
            onDone={() => setTeach(false)}
          />
        )}
      </div>
    </div>
  );
                         }
