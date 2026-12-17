"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import TeachMode from "@/components/TeachMode";

export default function GalaxyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isTutor = id === "tutor";
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);
  const [loading, setLoading] = useState(false);

  // Tutor Mode
  const [level, setLevel] = useState(1);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [boardExam, setBoardExam] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [myMemory, setMyMemory] = useState("");

  // Socratic Mode
  const [socraticOn, setSocraticOn] = useState(false);

  // Hands-Free / Voice
  const [handsFree, setHandsFree] = useState(false);
  const [listening, setListening] = useState(false);

  // Black Hole Mode
  const [blackHoleMode, setBlackHoleMode] = useState(false);

  const getLevelLabel = () => {
    if (level <= 2) return "Class 1-5";
    if (level <= 4) return "Class 6-8";
    if (level <= 6) return "Class 9-10";
    return "Class 11-12";
  };

  const speak = (text: string) => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      window.speechSynthesis.speak(u);
    } catch {}
  };

  const handleDeleteThisGalaxy = () => {
    if (!confirm("Is Galaxy ko delete karna hai? Ye wapas nahi aayega.")) return;
    try {
      const saved = JSON.parse(localStorage.getItem("galaxies") || "[]");
      const filtered = Array.isArray(saved) ? saved.filter((g: any) => g.id !== id && g.name !== id) : [];
      localStorage.setItem("galaxies", JSON.stringify(filtered));
    } catch {}
    setMessages([]);
    router.push("/");
  };

  const sendWithText = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg = text;
    setMessages((prev) => [...prev, "You: " + userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          galaxyId: id,
          socratic: socraticOn,
          boardExam: boardExam,
          blackHole: blackHoleMode,
          level: level,
          memory: myMemory,
          history: messages.slice(-6),
        }),
      });

      if (!res.ok) throw new Error("API failed");

      const data = await res.json();
      let reply = data.reply || data.answer || data.text || "No reply from AI.";
      if (blackHoleMode) {
        reply = "🕳️ Truth Check: " + reply + " | Source check: Agar ye fact hai to 2 sources se verify karo - Google / Book.";
      }
      const fullReply = "Aether: " + reply;
      setMessages((prev) => [...prev, fullReply]);
      if (handsFree) speak(reply);

      if (isTutor && !socraticOn) {
        const next = correctStreak + 1;
        if (next >= 3) {
          setLevel((l) => l + 1);
          setCorrectStreak(0);
          setMessages((prev) => [...prev, "🎉 Level Up! Ab tum Level " + (level + 1) + " par ho!"]);
        } else {
          setCorrectStreak(next);
        }
      }
    } catch (e) {
      const fallback = socraticOn
        ? `❓ Socratic: Tumhe kya lagta hai - "${userMsg}" ka pehla step kya hoga?`
        : "⚠️ AI API not connected yet. Check /api/chat exists in your project. Tumhara sawal save ho gaya hai.";
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setLoading(false);
    }
  };

  const send = () => {
    sendWithText(msg);
    setMsg("");
  };

  const toggleVoice = () => {
    if (listening) {
      setListening(false);
      return;
    }
    const Rec = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!Rec) {
      alert("Voice not supported in this browser. Use Chrome.");
      return;
    }
    const rec = new Rec();
    rec.lang = "en-US";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setMsg(text);
      sendWithText(text);
      setMsg("");
    };
    rec.start();
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-sm text-white/50">
            ← Back
          </Link>
          {id !== "tutor" && (
            <button
              onClick={handleDeleteThisGalaxy}
              className="ml-auto text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full"
            >
              🗑 Delete Galaxy
            </button>
          )}
        </div>
        <h1 className="text-xl font-bold mt-2">Galaxy: {id}</h1>
        <p className="text-xs text-white/60">Ask anything.</p>

        {handsFree && (
          <span className="inline-block mt-2 text-[11px] bg-green-600 px-2 py-1 rounded-full">
            Hands-Free ON
          </span>
        )}

        {blackHoleMode && (
          <p className="text-[11px] text-violet-300 mt-2">
            🕳️ Black Hole Mode - Truth Check ON - Har jawab verify hoga
          </p>
        )}

        <div className="flex gap-2 mt-2 flex-wrap">
          <button
            onClick={() => setBlackHoleMode(!blackHoleMode)}
            className="text-[11px] bg-violet-600/40 border border-violet-400/40 px-2 py-1 rounded-full"
          >
            🕳️ Black Hole: {blackHoleMode ? "ON" : "OFF"}
          </button>
        </div>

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
            {socraticOn && (
              <span className="text-[11px] bg-purple-600 px-2 py-1 rounded-full">
                ❓ Socratic ON
              </span>
            )}
            <button
              onClick={() => setBoardExam(!boardExam)}
              className="text-[11px] bg-white/10 px-2 py-1 rounded-full"
            >
              📝 Board Exam: {boardExam ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setSocraticOn(!socraticOn)}
              className="text-[11px] bg-purple-600/40 border border-purple-400/40 px-2 py-1 rounded-full"
            >
              ❓ Socratic: {socraticOn ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setHandsFree(!handsFree)}
              className="text-[11px] bg-green-600/40 border border-green-400/40 px-2 py-1 rounded-full"
            >
              🎙️ Hands-Free: {handsFree ? "ON" : "OFF"}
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

        {socraticOn && (
          <p className="text-[11px] text-purple-300 mt-2">
            ❓ Socratic Mode - Aether jawab nahi dega, sirf sawal poochega
          </p>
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
            <p className="text-white/40 text-sm">No messages yet. Type below or tap Mic.</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className="bg-white/10 p-3 rounded-xl text-sm">
              {m}
            </div>
          ))}
          {loading && (
            <div className="bg-white/5 p-3 rounded-xl text-sm text-white/50">
              Aether soch raha hai...
            </div>
          )}
        </div>

        <div className="flex gap-2 items-center mt-4">
          <button
            onClick={toggleVoice}
            className={`w-11 h-11 rounded-full shrink-0 text-lg ${listening ? "bg-red-600" : "bg-white/10"}`}
          >
            {listening ? "Stop" : "Mic"}
          </button>
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            placeholder={socraticOn ? "Soch kar jawab likho..." : "Ask anything..."}
            className="flex-1 bg-white/10 rounded-full px-4 py-3 text-sm outline-none"
          />
          <button
            onClick={send}
            disabled={loading}
            className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold disabled:opacity-50"
          >
            {loading ? "..." : "Send"}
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
