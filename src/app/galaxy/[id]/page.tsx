"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import TeachMode from "@/components/TeachMode";

type Card = { q: string; a: string };
type MCQ = { q: string; options: string[]; answer: number; explain: string };

export default function GalaxyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isTutor = id === "tutor";
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);
  const [loading, setLoading] = useState(false);

  // Tutor
  const [level, setLevel] = useState(1);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [boardExam, setBoardExam] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [myMemory, setMyMemory] = useState("");
  const [socraticOn, setSocraticOn] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [listening, setListening] = useState(false);
  const [blackHoleMode, setBlackHoleMode] = useState(false);

  // Homework + Parent
  const [homeworkOn, setHomeworkOn] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const [parentPin, setParentPin] = useState("");
  const [savedPin, setSavedPin] = useState("");
  const [safeMode, setSafeMode] = useState(true);
  const [timeLimit, setTimeLimit] = useState("60");

  // Flashcards
  const [showCards, setShowCards] = useState(false);
  const [cardTopic, setCardTopic] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardsLoading, setCardsLoading] = useState(false);

  // 2. MCQ Exam
  const [showMCQ, setShowMCQ] = useState(false);
  const [mcqTopic, setMcqTopic] = useState("");
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [mcqIndex, setMcqIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);
  const [mcqLoading, setMcqLoading] = useState(false);

  const getLevelLabel = () => {
    if (level <= 2) return "Class 1-5";
    if (level <= 4) return "Class 6-8";
    if (level <= 6) return "Class 9-10";
    return "Class 11-12";
  };

  const speak = (text: string) => {
    try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; window.speechSynthesis.speak(u); } catch {}
  };

  const handleDeleteThisGalaxy = () => {
    if (!confirm("Is Galaxy ko delete karna hai? Ye wapas nahi aayega.")) return;
    try { const saved = JSON.parse(localStorage.getItem("galaxies") || "[]"); const filtered = Array.isArray(saved) ? saved.filter((g: any) => g.id !== id && g.name !== id) : []; localStorage.setItem("galaxies", JSON.stringify(filtered)); } catch {}
    setMessages([]); router.push("/");
  };

  const saveParentSettings = () => {
    if (parentPin.length < 4) { alert("PIN 4 digits ka hona chahiye"); return; }
    setSavedPin(parentPin);
    try { localStorage.setItem("aether_parent", JSON.stringify({ pin: parentPin, safeMode, timeLimit })); } catch {}
    alert("Parent Setup Saved!");
    setShowParent(false);
  };

  const makeFlashcards = async () => {
    const topic = cardTopic.trim() || msg.trim() || "General Knowledge";
    setCardsLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `Make 5 flashcards for topic: ${topic}. Return as JSON array with q and a only.`, galaxyId: id, level: level }) });
      const data = await res.json();
      const text = data.reply || data.answer || data.text || "";
      let parsed: Card[] = [];
      try { const s = text.indexOf("["); const e = text.lastIndexOf("]") + 1; if (s >= 0 && e > s) parsed = JSON.parse(text.slice(s, e)); } catch {}
      if (!parsed.length) {
        parsed = [
          { q: `${topic} - Q1: Definition kya hai?`, a: `Definition: ${topic} ka basic matlab samjho, phir 1 example yaad karo.` },
          { q: `${topic} - Q2: 1 example do?`, a: `Example: Rozana zindagi se 1 example socho.` },
          { q: `${topic} - Q3: Kyun important hai?`, a: `Important is liye kyunki ye exam me aur real life me kaam aata hai.` },
          { q: `${topic} - Q4: Rule / Formula kya hai?`, a: `Rule ko 2 dafa likho, yaad ho jayega.` },
          { q: `${topic} - Q5: 1 line me jawab?`, a: `1 line: ${topic} ko apne lafzon me samjhao.` },
        ];
      }
      setCards(parsed); setCardIndex(0); setFlipped(false);
    } catch { setCards([{ q: topic, a: "Error, dobara try karo." }]); setCardIndex(0); setFlipped(false); }
    finally { setCardsLoading(false); }
  };

  const makeMCQ = async () => {
    const topic = mcqTopic.trim() || msg.trim() || "Science";
    setMcqLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `Make 5 MCQs for topic: ${topic}. Each with q, options (4), answer (0-3 index), explain. Return JSON array only.`, galaxyId: id, level: level, boardExam: boardExam }) });
      const data = await res.json();
      const text = data.reply || data.answer || data.text || "";
      let parsed: MCQ[] = [];
      try { const s = text.indexOf("["); const e = text.lastIndexOf("]") + 1; if (s >= 0 && e > s) parsed = JSON.parse(text.slice(s, e)); } catch {}
      if (!parsed.length || !parsed[0].options) {
        parsed = [
          { q: `${topic} - Q1: ${topic} ka main concept kya hai?`, options: ["Option A - Basic definition", "Option B - Galat concept", "Option C - Ulta concept", "Option D - Koi taluq nahi"], answer: 0, explain: "Basic definition hi sahi hai." },
          { q: `${topic} - Q2: Is ki example kaunsi hai?`, options: ["Galat example", "Sahi example", "Ulti example", "Koi nahi"], answer: 1, explain: "Rozana wali example sahi hai." },
          { q: `${topic} - Q3: Ye kis kaam aata hai?`, options: ["Kisi kaam nahi", "Exam + Real life", "Sirf exam", "Sirf book"], answer: 1, explain: "Exam + Real life dono me kaam aata hai." },
          { q: `${topic} - Q4: Is ka rule kya hai?`, options: ["Rule A", "Rule B (Sahi)", "Rule C", "Rule D"], answer: 1, explain: "Rule B yaad rakho." },
          { q: `${topic} - Q5: 1 line summary?`, options: ["Galat summary", "Galat summary 2", "Sahi summary", "Galat summary 3"], answer: 2, explain: "Apne lafzon wali summary sahi hai." },
        ];
      }
      setMcqs(parsed); setMcqIndex(0); setSelected(null); setScore(0); setMcqDone(false);
    } catch { setMcqs([]); }
    finally { setMcqLoading(false); }
  };

  const answerMCQ = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = mcqs[mcqIndex].answer === idx;
    if (correct) setScore((s) => s + 1);
    else setScore((s) => s - 0.25);
  };

  const nextMCQ = () => {
    if (mcqIndex + 1 >= mcqs.length) setMcqDone(true);
    else { setMcqIndex((i) => i + 1); setSelected(null); }
  };

  const sendWithText = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg = text;
    setMessages((prev) => [...prev, "You: " + userMsg]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: userMsg, galaxyId: id, socratic: socraticOn, boardExam: boardExam, blackHole: blackHoleMode, homework: homeworkOn, safeMode: safeMode, level: level, memory: myMemory, history: messages.slice(-6) }) });
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      let reply = data.reply || data.answer || data.text || "No reply from AI.";
      if (homeworkOn) reply = "📚 Homework Help (Step-by-step): " + reply;
      if (blackHoleMode) reply = "🕳️ Truth Check: " + reply + " | Verify: 2 sources se check karo.";
      setMessages((prev) => [...prev, "Aether: " + reply]);
      if (handsFree) speak(reply);
      if (isTutor && !socraticOn) {
        const next = correctStreak + 1;
        if (next >= 3) { setLevel((l) => l + 1); setCorrectStreak(0); setMessages((prev) => [...prev, "🎉 Level Up! Ab tum Level " + (level + 1) + " par ho!"]); }
        else setCorrectStreak(next);
      }
    } catch (e) { setMessages((prev) => [...prev, socraticOn ? `❓ Socratic: "${userMsg}" ka pehla step kya hoga?` : "⚠️ AI API not connected yet."]); }
    finally { setLoading(false); }
  };

  const send = () => { sendWithText(msg); setMsg(""); };

  const toggleVoice = () => {
    if (listening) { setListening(false); return; }
    const Rec = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!Rec) { alert("Voice not supported. Use Chrome."); return; }
    const rec = new Rec(); rec.lang = "en-US";
    rec.onstart = () => setListening(true); rec.onend = () => setListening(false);
    rec.onresult = (e: any) => { const text = e.results[0][0].transcript; setMsg(text); sendWithText(text); setMsg(""); };
    rec.start();
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-sm text-white/50">← Back</Link>
          {id !== "tutor" && (<button onClick={handleDeleteThisGalaxy} className="ml-auto text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full">🗑 Delete Galaxy</button>)}
        </div>
        <h1 className="text-xl font-bold mt-2">Galaxy: {id}</h1>
        <p className="text-xs text-white/60">Ask anything.</p>

        {handsFree && (<span className="inline-block mt-2 text-[11px] bg-green-600 px-2 py-1 rounded-full">Hands-Free ON</span>)}
        {blackHoleMode && (<p className="text-[11px] text-violet-300 mt-2">🕳️ Black Hole Mode ON</p>)}
        {homeworkOn && (<p className="text-[11px] text-amber-300 mt-2">📚 Homework Mode ON</p>)}

        <div className="flex gap-2 mt-2 flex-wrap">
          <button onClick={() => setBlackHoleMode(!blackHoleMode)} className="text-[11px] bg-violet-600/40 border border-violet-400/40 px-2 py-1 rounded-full">🕳️ Black Hole: {blackHoleMode ? "ON" : "OFF"}</button>
          <button onClick={() => setHomeworkOn(!homeworkOn)} className="text-[11px] bg-amber-600/40 border border-amber-400/40 px-2 py-1 rounded-full">📚 Homework: {homeworkOn ? "ON" : "OFF"}</button>
          <button onClick={() => setShowParent(!showParent)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">👨‍👩‍👦 Parent Setup {savedPin ? "✓" : ""}</button>
          <button onClick={() => { setShowCards(!showCards); if (!showCards && cards.length === 0) makeFlashcards(); }} className="text-[11px] bg-cyan-600/40 border border-cyan-400/40 px-2 py-1 rounded-full">📇 Flashcards: {showCards ? "ON" : "OFF"}</button>
          <button onClick={() => { setShowMCQ(!showMCQ); if (!showMCQ && mcqs.length === 0) makeMCQ(); }} className="text-[11px] bg-emerald-600/40 border border-emerald-400/40 px-2 py-1 rounded-full">📝 MCQ Exam: {showMCQ ? "ON" : "OFF"}</button>
        </div>

        {showParent && (
          <div className="mt-2 bg-white/5 p-3 rounded-xl">
            <p className="text-sm font-bold">👨‍👩‍👦 Parent Setup</p>
            <input value={parentPin} onChange={(e) => setParentPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} placeholder="1234" inputMode="numeric" className="w-full mt-1 bg-white/10 rounded-lg px-3 py-2 text-sm outline-none" />
            <div className="flex gap-2 mt-2 flex-wrap">
              <button onClick={() => setSafeMode(!safeMode)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">Safe Mode: {safeMode ? "ON" : "OFF"}</button>
              <select value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full text-white"><option value="30" className="text-black">30 min</option><option value="60" className="text-black">60 min</option><option value="120" className="text-black">120 min</option></select>
              <button onClick={saveParentSettings} className="text-[11px] bg-white text-black px-3 py-1 rounded-full font-bold">Save</button>
            </div>
            {savedPin && (<p className="text-[11px] text-green-300 mt-1">✓ Saved - Safe: {safeMode ? "ON" : "OFF"} | Time: {timeLimit} min</p>)}
          </div>
        )}

        {showCards && (
          <div className="mt-2 bg-white/5 p-3 rounded-xl">
            <p className="text-sm font-bold">📇 Flashcards</p>
            <div className="flex gap-2 mt-2">
              <input value={cardTopic} onChange={(e) => setCardTopic(e.target.value)} placeholder="Topic - e.g. Photosynthesis" className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-sm outline-none" />
              <button onClick={makeFlashcards} disabled={cardsLoading} className="bg-white text-black px-3 py-2 rounded-lg text-sm font-bold disabled:opacity-50">{cardsLoading ? "..." : "Make"}</button>
            </div>
            {cards.length > 0 && (
              <div className="mt-3">
                <div onClick={() => setFlipped(!flipped)} className="bg-white text-black p-4 rounded-xl cursor-pointer min-h-[100px] flex flex-col justify-center">
                  <p className="text-[11px] text-black/50">{cardIndex + 1}/{cards.length} - Tap to flip</p>
                  <p className="font-bold mt-1">{flipped ? cards[cardIndex].a : cards[cardIndex].q}</p>
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => { setCardIndex((i) => Math.max(0, i - 1)); setFlipped(false); }} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">← Prev</button>
                  <button onClick={() => { setCardIndex((i) => Math.min(cards.length - 1, i + 1)); setFlipped(false); }} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">Next →</button>
                </div>
              </div>
            )}
          </div>
        )}

        {showMCQ && (
          <div className="mt-2 bg-white/5 p-3 rounded-xl">
            <p className="text-sm font-bold">📝 MCQ Exam - Board Style</p>
            <p className="text-[11px] text-white/60">Sahi = +1, Galat = -0.25 (Negative Marking)</p>
            <div className="flex gap-2 mt-2">
              <input value={mcqTopic} onChange={(e) => setMcqTopic(e.target.value)} placeholder="Topic - e.g. Light, Fractions" className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-sm outline-none" />
              <button onClick={makeMCQ} disabled={mcqLoading} className="bg-white text-black px-3 py-2 rounded-lg text-sm font-bold disabled:opacity-50">{mcqLoading ? "..." : "Start"}</button>
            </div>
            {mcqs.length > 0 && !mcqDone && (
              <div className="mt-3">
                <p className="text-[11px] text-white/60">Q {mcqIndex + 1}/{mcqs.length} | Score: {score.toFixed(2)}</p>
                <p className="font-bold mt-1">{mcqs[mcqIndex].q}</p>
                <div className="space-y-2 mt-2">
                  {mcqs[mcqIndex].options.map((opt, i) => (
                    <button key={i} onClick={() => answerMCQ(i)} className={`w-full text-left p-3 rounded-xl text-sm ${selected === null ? "bg-white/10" : i === mcqs[mcqIndex].answer ? "bg-green-600" : selected === i ? "bg-red-600" : "bg-white/10"}`}>{String.fromCharCode(65 + i)}. {opt}</button>
                  ))}
                </div>
                {selected !== null && (<p className="text-xs mt-2 text-white/70">Explain: {mcqs[mcqIndex].explain}</p>)}
                {selected !== null && (<button onClick={nextMCQ} className="mt-2 bg-white text-black px-3 py-2 rounded-full text-sm font-bold">{mcqIndex + 1 >= mcqs.length ? "Finish" : "Next →"}</button>)}
              </div>
            )}
            {mcqDone && (
              <div className="mt-3 bg-white text-black p-4 rounded-xl">
                <p className="font-bold">Result: {score.toFixed(2)} / {mcqs.length}</p>
                <p className="text-sm">{score >= 3 ? "🎉 Pass! Zabardast!" : "💪 Try Again - Flashcards se revise karo, phir dobara."}</p>
                <button onClick={makeMCQ} className="mt-2 bg-black text-white px-3 py-1 rounded-full text-sm">Retry</button>
              </div>
            )}
          </div>
        )}

        {isTutor && (
          <div className="flex gap-2 mt-2 flex-wrap">
            <span className="text-[11px] bg-violet-600/30 border border-violet-400/40 px-2 py-1 rounded-full">🧠 {getLevelLabel()} - Level {level}</span>
            <span className="text-[11px] bg-amber-500/20 border border-amber-400/40 px-2 py-1 rounded-full">⭐ Streak: {correctStreak}/3 to Level Up</span>
            {boardExam && (<span className="text-[11px] bg-red-600/30 border border-red-400/40 px-2 py-1 rounded-full">📝 Board Exam Mode ON</span>)}
            {socraticOn && (<span className="text-[11px] bg-purple-600 px-2 py-1 rounded-full">❓ Socratic ON</span>)}
            <button onClick={() => setBoardExam(!boardExam)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">📝 Board Exam: {boardExam ? "ON" : "OFF"}</button>
            <button onClick={() => setSocraticOn(!socraticOn)} className="text-[11px] bg-purple-600/40 border border-purple-400/40 px-2 py-1 rounded-full">❓ Socratic: {socraticOn ? "ON" : "OFF"}</button>
            <button onClick={() => setHandsFree(!handsFree)} className="text-[11px] bg-green-600/40 border border-green-400/40 px-2 py-1 rounded-full">🎙️ Hands-Free: {handsFree ? "ON" : "OFF"}</button>
            <button onClick={() => setShowMemory(!showMemory)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">💭 My Memory: {myMemory ? myMemory.split("|").length + " facts" : "Empty"}</button>
            <button onClick={() => setTeach(true)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">🎓 Teach Me</button>
          </div>
        )}

        {socraticOn && (<p className="text-[11px] text-purple-300 mt-2">❓ Socratic Mode - Aether jawab nahi dega, sirf sawal poochega</p>)}
        {isTutor && showMemory && (
          <div className="mt-2 bg-white/5 p-3 rounded-xl">
            <p className="text-xs text-white/60">My Memory (separate facts with | )</p>
            <input value={myMemory} onChange={(e) => setMyMemory(e.target.value)} placeholder="e.g. My name is Nasir | I am in Class 10" className="w-full mt-1 bg-white/10 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
        )}

        <div className="mt-4 space-y-2 min-h-[300px]">
          {messages.length === 0 && (<p className="text-white/40 text-sm">No messages yet. Type below or tap Mic.</p>)}
          {messages.map((m, i) => (<div key={i} className="bg-white/10 p-3 rounded-xl text-sm">{m}</div>))}
          {loading && (<div className="bg-white/5 p-3 rounded-xl text-sm text-white/50">Aether soch raha hai...</div>)}
        </div>

        <div className="flex gap-2 items-center mt-4">
          <button onClick={toggleVoice} className={`w-11 h-11 rounded-full shrink-0 text-lg ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "Stop" : "Mic"}</button>
          <input value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={socraticOn ? "Soch kar jawab likho..." : homeworkOn ? "Homework sawal likho..." : "Ask anything..."} className="flex-1 bg-white/10 rounded-full px-4 py-3 text-sm outline-none" />
          <button onClick={send} disabled={loading} className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold disabled:opacity-50">{loading ? "..." : "Send"}</button>
        </div>

        {teach && (
          <TeachMode steps={[{ id: "ask-box", title: "Ask Anything", text: "Type your question here", speak: "Type your question here" }, { id: "mic-btn", title: "Speak", text: "Tap mic to speak", speak: "Tap mic to speak" }]} onDone={() => setTeach(false)} />
        )}
      </div>
    </div>
  );
                                                                                                                                    }
