// src/app/galaxy/[id]/page.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Flashcards from "@/components/Flashcards";
import MCQExam from "@/components/MCQExam";
import VoiceQuiz from "@/components/VoiceQuiz";
import ParentReport from "@/components/ParentReport";
import ChapterBrain from "@/components/ChapterBrain";
import LiveCamera from "@/components/LiveCamera";
import ScreenShare from "@/components/ScreenShare";
import VisualMemory from "@/components/VisualMemory";
import HighlightCam from "@/components/HighlightCam";
import Podcast from "@/components/Podcast";
import StudyPlan from "@/components/StudyPlan";
import OralMockExam from "@/components/OralMockExam";
import ProactiveAgent from "@/components/ProactiveAgent";
import ToolsWidget from "@/components/ToolsWidget";
import TeachMode from "@/components/TeachMode";

export default function GalaxyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);
  const [loading, setLoading] = useState(false);
  const [student] = useState("Student");
  const [studentClass] = useState("Class 7");
  const [topic] = useState("");

  const send = async () => {
    if (!msg.trim() || loading) return;
    const userMsg = msg;
    setMessages((p) => [...p, "You: " + userMsg]);
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, galaxyId: id, student, studentClass }),
      });
      const data = await res.json();
      const reply = data.reply || data.answer || data.text || "No reply.";
      setMessages((p) => [...p, "Aether: " + reply]);
    } catch {
      setMessages((p) => [...p, "⚠️ AI API not connected yet."]);
    }
    setLoading(false);
  };

  const deleteGalaxy = () => {
    if (!confirm("Is Galaxy ko delete karna hai?")) return;
    try {
      const saved = JSON.parse(localStorage.getItem("galaxies") || "[]");
      const filtered = Array.isArray(saved) ? saved.filter((g: any) => g.id !== id && g.name !== id) : [];
      localStorage.setItem("galaxies", JSON.stringify(filtered));
    } catch {}
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4">
      <div className="max-w-2xl mx-auto space-y-3">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-sm text-white/50">← Back</Link>
          {id !== "tutor" && <button onClick={deleteGalaxy} className="ml-auto text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full">🗑 Delete Galaxy</button>}
        </div>
        <h1 className="text-xl font-bold">Galaxy: {id}</h1>
        <p className="text-xs text-white/60">{student} • {studentClass} • Ask anything.</p>

        {/* Chat */}
        <div className="space-y-2 min-h-[200px]">
          {messages.length === 0 && <p className="text-white/40 text-sm">No messages yet. Neeche likho.</p>}
          {messages.map((m, i) => <div key={i} className="bg-white/10 p-3 rounded-xl text-sm">{m}</div>)}
          {loading && <div className="bg-white/5 p-3 rounded-xl text-sm text-white/50">Aether soch raha hai...</div>}
        </div>
        <div className="flex gap-2">
          <input value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Ask anything..." className="flex-1 bg-white/10 rounded-full px-4 py-3 text-sm outline-none" />
          <button onClick={send} disabled={loading} className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold disabled:opacity-50">{loading ? "..." : "Send"}</button>
        </div>
        <button onClick={() => setTeach(true)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">🎓 Teach Me</button>

        {/* ASTRA Features - Sab alag files se */}
        <Flashcards student={student} studentClass={studentClass} topic={topic} />
        <MCQExam student={student} studentClass={studentClass} topic={topic} />
        <VoiceQuiz student={student} studentClass={studentClass} topic={topic} />
        <ChapterBrain student={student} studentClass={studentClass} topic={topic} />
        <LiveCamera student={student} studentClass={studentClass} />
        <ScreenShare student={student} studentClass={studentClass} />
        <VisualMemory student={student} studentClass={studentClass} />
        <HighlightCam student={student} studentClass={studentClass} />
        <Podcast student={student} studentClass={studentClass} topic={topic} />
        <StudyPlan student={student} studentClass={studentClass} />
        <OralMockExam student={student} studentClass={studentClass} topic={topic} />
        <ProactiveAgent student={student} studentClass={studentClass} />
        <ToolsWidget student={student} studentClass={studentClass} />
        <ParentReport student={student} studentClass={studentClass} />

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
