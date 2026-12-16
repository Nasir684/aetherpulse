// @ts-nocheck
"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import VoiceCoach from "@/components/VoiceCoach";
import AutoDiagram from "@/components/AutoDiagram";
import ExperimentVideo from "@/components/ExperimentVideo";
import ChapterBrain from "@/components/ChapterBrain";
import LiveCamera from "@/components/LiveCamera";
import ScreenShare from "@/components/ScreenShare";
import VisualMemory from "@/components/VisualMemory";
import HighlightCam from "@/components/HighlightCam";
import ProactiveAgent from "@/components/ProactiveAgent";
import Flashcards from "@/components/Flashcards";
import Podcast from "@/components/Podcast";
import StudyPlan from "@/components/StudyPlan";
import SocraticMode from "@/components/SocraticMode";
import OralMockExam from "@/components/OralMockExam";
import ToolsWidget from "@/components/ToolsWidget";
import { detectFormat, makePPT, makeCSV, makeExcel, makePDF, makeDocx, makeChart } from "@/lib/generators";
import TeachMode from "@/components/TeachMode";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { galaxies, messages, hydrate, hydrated, sendMessage, deleteGalaxy } = useAether();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [attached, setAttached] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [parentNumber, setParentNumber] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_parent_number") || "" : "");
  const [studentName, setStudentName] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_name") || "Nishaal" : "Nishaal");
  const [studentClass, setStudentClass] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_class") || "Class 1" : "Class 1");
  const [homework, setHomework] = useState<{ id: string; task: string; done: boolean; score?: string }[]>([]);
  const [showParentSetup, setShowParentSetup] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [openTool, setOpenTool] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [tutorLang, setTutorLang] = useState<"ur-PK" | "en-US">("en-US");
  const [blackHoleMode, setBlackHoleMode] = useState(false);
  const [reportReady, setReportReady] = useState(false);
  const [quizReady, setQuizReady] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [revision, setRevision] = useState<string | null>(null);
  const [quizSent, setQuizSent] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [creatorStatus, setCreatorStatus] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<{ format: string; title: string } | null>(null);
  const [weeklyReady, setWeeklyReady] = useState(false);
  const [pendingAlert, setPendingAlert] = useState(false);
  const [studyMinutes, setStudyMinutes] = useState(0);
  const [weakTopics, setWeakTopics] = useState<{ topic: string; count: number; mastered: boolean }[]>([]);
  const [voiceQuiz, setVoiceQuiz] = useState<{ q: string; topic: string }[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizActive, setQuizActive] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const [aetherLevel, setAetherLevel] = useState<number>(() => typeof window !== "undefined" ? parseInt(localStorage.getItem("aether_level") || "1") : 1);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [mcqQuiz, setMcqQuiz] = useState<{ q: string; options: string[]; correct: number; explain: string; topic: string }[]>([]);
  const [mcqIndex, setMcqIndex] = useState(0);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqActive, setMcqActive] = useState(false);
  const [mcqDone, setMcqDone] = useState(false);
  const [mcqSelected, setMcqSelected] = useState<number | null>(null);
  const [mcqShowAnswer, setMcqShowAnswer] = useState(false);
  const [mcqTimeLeft, setMcqTimeLeft] = useState(60);
  const [examMode, setExamMode] = useState<"practice" | "exam">("practice");
  const [myMemory, setMyMemory] = useState("");
  const [showMemory, setShowMemory] = useState(false);
  const [showResumeQuiz, setShowResumeQuiz] = useState(false);
  const [showResumeVoice, setShowResumeVoice] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastUserMsg, setLastUserMsg] = useState("");
  // NEW: Socratic Mode
  const [socraticOn, setSocraticOn] = useState(false);

  const recogRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handsFreeRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioQueue = useRef<string[]>([]);
  const isPlayingQueue = useRef(false);
  const tutorLangRef = useRef<"ur-PK" | "en-US">("en-US");
  const speakTokenRef = useRef(0);
  const streamIntervalRef = useRef<any>(null);

  const galaxy = galaxies.find(g => g.id === id);
  const isTutor = galaxy?.id === "tutor" || galaxy?.name?.toLowerCase().includes("tutor");
  const msgs = messages.filter(m => m.galaxyId === id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const visibleMsgs = showAll ? msgs : msgs.slice(-10);
  const displayName = studentName || "Student";

  const getMemoryKey = (name: string) => `aether_memory_${(name || "Student").trim().toLowerCase().replace(/\s+/g, "_")}`;
  const getWeakKey = (name: string) => `aether_weak_${(name || "Student").trim().toLowerCase().replace(/\s+/g, "_")}_${id}`;
  const getLevelKey = (name: string) => `aether_level_${(name || "Student").trim().toLowerCase().replace(/\s+/g, "_")}`;

  useEffect(() => {
    hydrate();
    const pending = localStorage.getItem(`aether_pending_${id}`);
    if (pending) { localStorage.removeItem(`aether_pending_${id}`); setTimeout(async () => { await sendMessage(id, pending, "chat"); }, 600); }
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem("aether_last_study_date");
    const lastTopics = localStorage.getItem("aether_last_topics");
    if (lastDate && lastDate !== today && lastTopics) setRevision(lastTopics);
    localStorage.setItem("aether_last_study_date", today);
    setSocraticOn(localStorage.getItem("aether_socratic") === "1");
    const onSocratic = () => setSocraticOn(localStorage.getItem("aether_socratic") === "1");
    window.addEventListener("aether_socratic_change", onSocratic);
    const loadAll = async () => {
      const nm = localStorage.getItem("aether_student_name") || "Nishaal";
      try {
        const memRes = await fetch(`/api/memory?student=${encodeURIComponent(nm)}`).then(r => r.json()).catch(() => null);
        if (memRes?.memory) setMyMemory(memRes.memory);
        if (memRes?.weak?.length) setWeakTopics(memRes.weak);
        const qRes = await fetch(`/api/quiz?student=${encodeURIComponent(nm)}`).then(r => r.json()).catch(() => null);
        if (qRes?.quiz?.mcqQuiz?.length && Date.now() - (qRes.quiz.updatedAt || 0) < 7200000) { (window as any).__resumeQuiz = qRes.quiz; setShowResumeQuiz(true); }
        if (qRes?.weak?.length) setWeakTopics(qRes.weak);
        const vRes = await fetch(`/api/voice-quiz?student=${encodeURIComponent(nm)}`).then(r => r.json()).catch(() => null);
        if (vRes?.quiz?.voiceQuiz?.length && Date.now() - (vRes.quiz.updatedAt || 0) < 7200000 && vRes.quiz.quizActive) { (window as any).__resumeVoice = vRes.quiz; setShowResumeVoice(true); }
      } catch {}
      try { const s = localStorage.getItem(getWeakKey(nm)); if (s) setWeakTopics(JSON.parse(s)); } catch {}
      const lv = localStorage.getItem(getLevelKey(nm)); if (lv) setAetherLevel(parseInt(lv));
    };
    loadAll();
    return () => { try { audioRef.current?.pause(); window.speechSynthesis?.cancel(); if (streamIntervalRef.current) clearInterval(streamIntervalRef.current); } catch {} window.removeEventListener("aether_socratic_change", onSocratic); };
  }, []);

  useEffect(() => {
    if (!studentName) return;
    const load = async () => {
      try {
        const memRes = await fetch(`/api/memory?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        setMyMemory(memRes?.memory || localStorage.getItem(getMemoryKey(studentName)) || "");
        if (memRes?.weak?.length) setWeakTopics(memRes.weak);
        const qRes = await fetch(`/api/quiz?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        if (qRes?.quiz?.mcqQuiz?.length && Date.now() - (qRes.quiz.updatedAt || 0) < 7200000) { (window as any).__resumeQuiz = qRes.quiz; setShowResumeQuiz(true); } else setShowResumeQuiz(false);
        const vRes = await fetch(`/api/voice-quiz?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        if (vRes?.quiz?.voiceQuiz?.length && Date.now() - (vRes.quiz.updatedAt || 0) < 7200000 && vRes.quiz.quizActive) { (window as any).__resumeVoice = vRes.quiz; setShowResumeVoice(true); } else setShowResumeVoice(false);
      } catch {}
      const lv = localStorage.getItem(getLevelKey(studentName)); if (lv) setAetherLevel(parseInt(lv));
    };
    load();
  }, [studentName]);

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const todayKey = now.toDateString();
      const sent = localStorage.getItem("aether_report_sent_" + todayKey);
      const weeklySent = localStorage.getItem("aether_weekly_sent_" + todayKey);
      const alertSent = localStorage.getItem("aether_alert_sent_" + todayKey);
      const pendingCount = homework.filter(h => !h.done).length;
      if (now.getHours() >= 20 && !sent && (homework.length > 0 || msgs.length > 0)) setReportReady(true);
      if (now.getDay() === 0 && now.getHours() >= 20 && !weeklySent && msgs.length > 0) setWeeklyReady(true);
      if (now.getHours() >= 18 && now.getHours() < 20 && !alertSent && pendingCount >= 2) setPendingAlert(true);
      if (now.getHours() >= 18 && now.getHours() < 20 && !alertSent && homework.length > 0 && homework.every(h => !h.done) && msgs.length < 2) setPendingAlert(true);
    };
    check(); const iv = setInterval(check, 60000); return () => clearInterval(iv);
  }, [homework.length, msgs.length]);

  useEffect(() => { if (homework.length > 0 && homework.every(h => h.done) && !quizSent) setQuizReady(true); }, [homework, quizSent]);

  useEffect(() => {
    const topics = msgs.filter(m => m.role === "user").slice(-3).map(m => m.text).join(" | ");
    if (topics) localStorage.setItem("aether_last_topics", topics);
    setStudyMinutes(Math.min(msgs.filter(m => m.role === "user").length * 1, 45));
    const counts: Record<string, number> = {};
    for (const m of msgs.filter(m => m.role === "user")) { const c = cleanTopic(m.text); if (c && c !== "General Study") counts[c] = (counts[c] || 0) + 1; }
    const detected = Object.entries(counts).filter(([_, n]) => n >= 2).map(([topic, count]) => ({ topic, count, mastered: false }));
    setWeakTopics(prev => { const merged = [...prev]; for (const d of detected) { const ex = merged.find(x => x.topic === d.topic); if (ex) ex.count = Math.max(ex.count, d.count); else merged.push(d); } if (merged.length) { localStorage.setItem(getWeakKey(studentName), JSON.stringify(merged)); fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, weak: merged }) }).catch(() => {}); } return merged; });
  }, [msgs.length]);

  useEffect(() => {
    if (!studentName || mcqQuiz.length === 0) return;
    const save = async () => {
      const quiz = { mcqQuiz, mcqIndex, mcqScore, examMode, timeLeft: mcqTimeLeft, mcqActive };
      try { await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, quiz, weak: weakTopics }) }); } catch {}
      localStorage.setItem(`aether_quiz_${studentName}`, JSON.stringify(quiz));
    };
    save();
  }, [mcqIndex, mcqScore, mcqQuiz.length, mcqActive]);

  useEffect(() => {
    if (!studentName || voiceQuiz.length === 0) return;
    const save = async () => {
      const quiz = { voiceQuiz, quizIndex, quizScore, quizActive };
      try { await fetch("/api/voice-quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, quiz }) }); } catch {}
      localStorage.setItem(`aether_voice_${studentName}`, JSON.stringify(quiz));
    };
    save();
  }, [quizIndex, quizScore, voiceQuiz.length, quizActive]);

  useEffect(() => { if (!mcqActive) return; if (mcqTimeLeft <= 0) { handleMcqNext(false); return; } const t = setTimeout(() => setMcqTimeLeft(v => v - 1), 1000); return () => clearTimeout(t); }, [mcqActive, mcqTimeLeft]);
  useEffect(() => { setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 150); }, [msgs.length, hydrated, showAll, streamingText]);

  const detectLanguage = (input: string): "en-US" | "ur-PK" => {
    if (/[\u0600-\u06FF]/.test(input)) return "ur-PK";
    const t = input.toLowerCase();
    const romanUrdu = ["kya", "kaise", "kyun", "kab", "kahan", "kis", "mera", "meri", "tumhara", "samjhao", "batao", "karo", "hai", "hain", "nahi", "acha", "zaroor", "kitab", "parhna", "likhna", "kaisa"];
    if (romanUrdu.some(w => t.split(/\s+/).includes(w))) return "ur-PK";
    return "en-US";
  };

  const cleanForSpeech = (txt: string) => txt.replace(/\*\*/g, "").replace(/##+/g, "").replace(/#{1,6}\s/g, "").replace(/[`*_~]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/\n+/g, ". ").replace(/\s+/g, " ").replace(/([.!?])\s+/g, "$1 ... ").trim().slice(0, 1500);
  const stopAllSpeech = () => { speakTokenRef.current += 1; try { audioRef.current?.pause(); audioRef.current!.src = ""; } catch {} try { window.speechSynthesis.cancel(); } catch {} audioQueue.current = []; isPlayingQueue.current = false; setSpeaking(false); };
  const playQueue = async (token: number, lang: "ur-PK" | "en-US") => {
    if (isPlayingQueue.current) return; isPlayingQueue.current = true; setSpeaking(true);
    while (audioQueue.current.length > 0) { if (token !== speakTokenRef.current) break; const chunk = audioQueue.current.shift()!; try { await new Promise<void>((resolve) => { if (!audioRef.current) audioRef.current = new Audio(); audioRef.current.src = `/api/speak-free?text=${encodeURIComponent(chunk)}&lang=${lang === "ur-PK" ? "ur" : "en"}`; audioRef.current.onended = () => resolve(); audioRef.current.onerror = () => resolve(); audioRef.current.play().catch(() => resolve()); }); } catch {} }
    if (token !== speakTokenRef.current) { isPlayingQueue.current = false; return; } isPlayingQueue.current = false; setSpeaking(false); if (handsFreeRef.current) setTimeout(() => toggleVoice(), 400);
  };
  const speakInTutorLang = async (txt: string, langOverride?: "ur-PK" | "en-US") => {
    stopAllSpeech(); const lang = langOverride || tutorLangRef.current; const clean = cleanForSpeech(txt); if (!clean) return; const token = speakTokenRef.current;
    const chunks = clean.match(/[^.!?]+[.!?]+/g) || [clean]; const finalChunks: string[] = []; let current = "";
    for (const c of chunks) { if ((current + c).length > 180) { if (current) finalChunks.push(current.trim()); current = c; } else current += c; } if (current) finalChunks.push(current.trim());
    audioQueue.current = finalChunks.slice(0, 8); await playQueue(token, lang);
  };

  const handleCreator = async (userText: string, aiText: string) => {
    const format = detectFormat(userText); if (!format) return; const title = userText.slice(0, 40) || "Aether";
    try {
      if (format === "image") {
        setGeneratingImage(true); setCreatorStatus("Generating image...");
        let prompt = userText.replace(/make image of|make photo of|make picture of|make image|make photo|image of|photo of|picture of|draw/gi, "").trim(); if (!prompt) prompt = "cute cat in a garden"; prompt = `${prompt}, cute, colorful, clear illustration, no text, no words, no letters`;
        const res = await fetch("/api/image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, student: displayName }) });
        if (res.ok) { const blob = await res.blob(); const url = URL.createObjectURL(blob); setGeneratedImage(url); setCreatorStatus("Image ready. Tap to download."); setLastFile({ format: "image", title }); } else setCreatorStatus("Image failed. Try again.");
        setGeneratingImage(false); return;
      }
      setCreatorStatus(`Creating ${format.toUpperCase()} file...`);
      if (format === "ppt") await makePPT(title, aiText); if (format === "xlsx") makeExcel(title, aiText); if (format === "csv") makeCSV(title, aiText); if (format === "pdf") makePDF(title, aiText); if (format === "docx") await makeDocx(title, aiText); if (format === "chart") makeChart(title, aiText); if (format === "essay") await makeDocx(title, aiText);
      setCreatorStatus(`${format.toUpperCase()} downloaded - Check Downloads folder.`); setLastFile({ format, title });
    } catch { setCreatorStatus("File creation failed. Try again."); }
  };

  const getLevelProfile = () => {
    const cls = parseInt(studentClass.replace(/[^0-9]/g, "") || "1");
    if (cls <= 1) return { label: "Level 1 - Beginner (Grade 1)", maxWords: 40, sentences: "very short", lang: "Urdu + Easy English, Roman Urdu", method: "Phonics + Picture + Story + Repeat", quiz: "Voice Quiz" };
    if (cls <= 3) return { label: "Level 2 - Explorer (Grade 2-3)", maxWords: 70, sentences: "short", lang: "Urdu + Simple English", method: "Scaffolding + Example + Question", quiz: "Voice Quiz" };
    if (cls <= 5) return { label: "Level 3 - Thinker (Grade 4-5)", maxWords: 100, sentences: "medium", lang: "English + Urdu help", method: "Socratic Questions + Real Life Example", quiz: "Voice Quiz" };
    if (cls <= 8) return { label: "Level 4 - Advanced (Grade 6-8)", maxWords: 150, sentences: "medium", lang: "English", method: "Socratic + Critical Thinking + Challenge", quiz: "MCQ Practice" };
    if (cls <= 10) return { label: "Level 5 - Matric / O-Level (Grade 9-10)", maxWords: 220, sentences: "detailed", lang: "English + Board Terminology", method: "Concept + Board Past Paper Style + MCQ + Numerical + Diagram Logic", quiz: "MCQ Exam Mode" };
    return { label: "Level 6 - Higher Secondary (Grade 11-12 / FSc / A-Level)", maxWords: 300, sentences: "detailed + analytical", lang: "English + Scientific Terms", method: "Deep Concept + Derivation + Numerical + MCQ Trap Analysis + Past Paper + Exam Strategy", quiz: "MCQ Exam Mode + Timed" };
  };
  const isHigherSecondary = () => { const cls = parseInt(studentClass.replace(/[^0-9]/g, "") || "1"); return cls >= 9; };

  const learnFromMessage = (userText: string) => {
    const t = userText.toLowerCase(); let newMem = myMemory;
    const add = (fact: string) => { if (!newMem.toLowerCase().includes(fact.toLowerCase())) newMem = newMem ? newMem + " | " + fact : fact; };
    if (t.includes("my name is") || t.includes("mera naam")) add(`Name: ${displayName}`);
    if (t.includes("i like") || t.includes("mujhe pasand")) add(`Likes: ${userText.slice(0, 60)}`);
    if (t.includes("i don't like") || t.includes("pasand nahi")) add(`Dislikes: ${userText.slice(0, 60)}`);
    if (t.includes("my favourite") || t.includes("mera favourite")) add(`Favourite: ${userText.slice(0, 60)}`);
    if (t.includes("remember") || t.includes("yaad rakho")) add(`Remember: ${userText.replace(/remember|yaad rakho/gi, "").trim().slice(0, 80)}`);
    if (newMem !== myMemory) { setMyMemory(newMem); localStorage.setItem(getMemoryKey(studentName), newMem); fetch("/api/memory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, memory: newMem }) }).catch(() => {}); }
  };
  const saveMemory = async () => {
    await fetch("/api/memory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, memory: myMemory, weak: weakTopics }) }).catch(() => {});
    localStorage.setItem(getMemoryKey(studentName), myMemory); setShowMemory(false); alert(`Memory saved for ${displayName} on cloud! Any device, same memory.`);
  };
  const clearMemory = async () => {
    if (!confirm(`Clear memory for ${displayName} only?`)) return;
    await fetch(`/api/memory?student=${encodeURIComponent(studentName)}`, { method: "DELETE" }).catch(() => {});
    setMyMemory(""); localStorage.removeItem(getMemoryKey(studentName));
  };

  const buildAdaptivePrompt = (userText: string) => {
    const p = getLevelProfile();
    const weak = weakTopics.filter(w => !w.mastered).map(w => w.topic).join(", ") || "none";
    const isGrade1 = studentClass.includes("1") && !studentClass.includes("10") && !studentClass.includes("11") && !studentClass.includes("12");
    const high = isHigherSecondary();
    const socratic = socraticOn ? `\nSOCRATIC MODE ON: NEVER give direct answer. Only ask 1 guiding question, give tiny hint, let student think. If student says "jawab bata do", still only ask question. Warm tone.` : "";
    return `[ADAPTIVE TUTOR INSTRUCTION - DO NOT REPEAT THIS]
Student: ${displayName}, ${studentClass}, Aether Level: ${aetherLevel}, Profile: ${p.label}
MY MEMORY (Private to this student only): ${myMemory || "No memory yet"}
Weak Topics: ${weak}
User asked: "${userText}"
${high ? `HIGHER SECONDARY MODE (Class 9-12): Teach like Board topper: Concept, Formula, Board Example, Trap / Common Mistake in MCQs. Use exact Board terms, units, formulas, step-by-step. After explaining, give 2 MCQs (A-D) Board style, 1 tricky distractor, explain why correct + why others wrong. End with 1 challenging MCQ/Numerical. Language: ${p.lang}, Max ${p.maxWords} words, Structure: Concept / Example / MCQ / Trap.` : `GRADE MODE: Scaffolding, Micro-Learning Max ${p.maxWords} words, ${p.sentences} sentences, ${isGrade1 ? "1 idea only." : "2 ideas max."} Language: ${p.lang}. Multi-Sensory Dekho Suno Bolo. Socratic: Ask 1 question at end. Positive: Shabash, never harsh Galat. Spaced Repetition for weak topics. Use emoji, rhyme, story for Grade 1.`}
${socratic}
If MY MEMORY exists, use it naturally. Do NOT list memory.
Now answer following ALL rules.`;
  };

  const streamText = (full: string, onDone: () => void) => {
    setIsStreaming(true); setStreamingText(""); let i = 0;
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    streamIntervalRef.current = setInterval(() => { i += 8; if (i >= full.length) { clearInterval(streamIntervalRef.current); setStreamingText(full); setIsStreaming(false); onDone(); } else setStreamingText(full.slice(0, i)); }, 20);
  };
  const stopStreaming = () => { if (streamIntervalRef.current) clearInterval(streamIntervalRef.current); setIsStreaming(false); setStreamingText(""); setSending(false); };
  const copyText = async (txt: string, mid: string) => { try { await navigator.clipboard.writeText(txt); setCopiedId(mid); setTimeout(() => setCopiedId(null), 1500); } catch { alert("Copy failed - Long press to copy"); } };
  const regenerate = async () => { if (!lastUserMsg || sending) return; await send(lastUserMsg, true); };

  const send = async (overrideText?: string, isRegen = false) => {
    const raw = overrideText ?? text;
    if (!raw.trim() || sending) return;
    const t = raw; if (!overrideText) setText(""); setSending(true); setStreamingText("");
    stopAllSpeech();
    if (!isRegen) setLastUserMsg(t);
    learnFromMessage(t);
    const detectedLang = detectLanguage(t);
    tutorLangRef.current = detectedLang; setTutorLang(detectedLang); setCreatorStatus(null);
    const aiText = await sendMessage(id, buildAdaptivePrompt(t), blackHoleMode ? "blackhole" : "chat");
    if (aiText) { streamText(aiText, () => { setSending(false); }); if (!blackHoleMode) handleCreator(t, aiText); if (autoSpeak && !blackHoleMode) speakInTutorLang(aiText.slice(0, 1500), detectedLang); } else setSending(false);
  };

  const toggleBlackHole = () => { setBlackHoleMode(!blackHoleMode); setCreatorStatus(null); setLastFile(null); setGeneratedImage(null); setGeneratingImage(false); stopAllSpeech(); };
  const handleDeleteThisGalaxy = () => { if (!galaxy) return; if (galaxy.id === "tutor") { alert("Tutor galaxy cannot be deleted."); return; } if (confirm(`Delete galaxy "${galaxy.name}"?\n\nAll its messages will be deleted. This cannot be undone.`)) { stopAllSpeech(); deleteGalaxy(galaxy.id); router.push("/"); } };
  const saveParentSettings = () => { localStorage.setItem("aether_parent_number", parentNumber); localStorage.setItem("aether_student_name", studentName); localStorage.setItem("aether_student_class", studentClass); setShowParentSetup(false); alert(`Saved for ${displayName}! Memory & Level switched to ${displayName}.`); };
  const addHomeworkFromDiary = (diaryText: string) => { const lines = diaryText.split("\n").filter(l => l.trim().length > 3).slice(0, 6); const tasks = lines.map((t, i) => ({ id: `${Date.now()}-${i}`, task: t.trim(), done: false })); if (tasks.length) setHomework(tasks); };
  const cleanTopic = (txt: string): string | null => { const t = txt.trim(); if (!t) return null; const low = t.toLowerCase(); if (low.includes("what time")) return null; if (low.includes("time is it")) return null; if (t.startsWith("[Image")) return null; if (t.startsWith("[Attached")) return null; if (t.startsWith("File:")) return null; if (t.includes("IMG-") && t.includes(".jpg")) return null; if (t.includes("OCR")) return null; if (low.includes("ok thanks")) return null; if (low.includes("thank you")) return null; if (t.length < 4) return null; if (t.startsWith("[ADAPTIVE")) return null; return t.length > 35 ? t.slice(0, 35) + "..." : t; };
  const getBestTopic = () => { for (const m of msgs.filter(m => m.role === "user")) { const c = cleanTopic(m.text); if (c) return c; } return "General Study"; };
  const getWeakTopic = () => { const users = msgs.filter(m => m.role === "user"); for (let i = 1; i < users.length; i++) { const c = cleanTopic(users[i].text); if (c) return c; } return "None - Good progress"; };
  const markMastered = async (topic: string) => { const next = weakTopics.map(w => w.topic === topic ? { ...w, mastered: true } : w); setWeakTopics(next); localStorage.setItem(getWeakKey(studentName), JSON.stringify(next)); await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: studentName, weak: next }) }).catch(() => {}); };
  const reviseWeakTopic = async (topic: string) => { await send(`Revise this weak topic again, easy words, 2 questions: ${topic}. Ask one by one.`); };
  const voiceCoachTopic = weakTopics.filter(w => !w.mastered)[0]?.topic || getBestTopic() || "General speaking";

  const startVoiceQuiz = async (resumeData?: any) => {
    if (resumeData) { setVoiceQuiz(resumeData.voiceQuiz); setQuizIndex(resumeData.quizIndex); setQuizScore(resumeData.quizScore); setQuizActive(true); setQuizDone(false); setShowResumeVoice(false); setTimeout(() => speakInTutorLang(resumeData.voiceQuiz[resumeData.quizIndex].q, tutorLangRef.current), 500); return; }
    const topics: string[] = []; for (const w of weakTopics.filter(w => !w.mastered)) topics.push(w.topic); for (const h of homework) topics.push(h.task); topics.push(getBestTopic());
    const uniq = Array.from(new Set(topics)).filter(Boolean).slice(0, 5);
    const qs = (uniq.length ? uniq : ["Photosynthesis", "Math", "English"]).map(t => ({ topic: t, q: tutorLangRef.current === "ur-PK" ? `${t} ke baare mein ek sawal: ${t} kya hai? Zara soch kar jawab do.` : `Question about ${t}: What is ${t}? Think and answer.` }));
    setVoiceQuiz(qs); setQuizIndex(0); setQuizScore(0); setQuizDone(false); setQuizActive(true); setShowResumeVoice(false);
    setTimeout(() => speakInTutorLang(qs[0].q, tutorLangRef.current), 500);
  };
  const answerQuiz = async (correct: boolean) => {
    const nextScore = correct ? quizScore + 1 : quizScore; setQuizScore(nextScore);
    if (correct) { const ns = correctStreak + 1; setCorrectStreak(ns); if (ns >= 3 && aetherLevel < 6) { const nl = aetherLevel + 1; setAetherLevel(nl); localStorage.setItem(getLevelKey(studentName), String(nl)); setCorrectStreak(0); } }
    else { setCorrectStreak(0); if (aetherLevel > 1 && quizScore === 0 && quizIndex >= 1) { const nl = aetherLevel - 1; setAetherLevel(nl); localStorage.setItem(getLevelKey(studentName), String(nl)); } }
    if (quizIndex + 1 >= voiceQuiz.length) { setQuizDone(true); setQuizActive(false); if (nextScore >= 4) { const next = weakTopics.map(w => ({ ...w, mastered: true })); setWeakTopics(next); localStorage.setItem(getWeakKey(studentName), JSON.stringify(next)); } await fetch(`/api/voice-quiz?student=${encodeURIComponent(studentName)}`, { method: "DELETE" }).catch(() => {}); localStorage.removeItem(`aether_voice_${studentName}`); setTimeout(() => speakInTutorLang(correct ? "Shabash! Quiz khatam. Tum ne bahut acha kiya!" : "Quiz khatam. Koi baat nahi, hum phir se revise karenge.", tutorLangRef.current), 400); }
    else { const ni = quizIndex + 1; setQuizIndex(ni); setTimeout(() => speakInTutorLang(voiceQuiz[ni].q, tutorLangRef.current), 500); }
  };

  const startMcqQuiz = async (mode: "practice" | "exam", resumeData?: any) => {
    if (resumeData) { setMcqQuiz(resumeData.mcqQuiz); setMcqIndex(resumeData.mcqIndex); setMcqScore(resumeData.mcqScore); setExamMode(resumeData.examMode); setMcqTimeLeft(resumeData.timeLeft || 60); setMcqActive(true); setMcqSelected(null); setMcqShowAnswer(false); setShowResumeQuiz(false); return; }
    setExamMode(mode); setCreatorStatus("Generating Board-style MCQs... Please wait");
    const topics = [...weakTopics.filter(w => !w.mastered).map(w => w.topic), ...homework.map(h => h.task), getBestTopic()].filter(Boolean).slice(0, 5);
    const topicStr = topics.length ? topics.join(", ") : "Physics, Chemistry, Biology, Math";
    const prompt = `Generate 10 Board-style MCQs for ${studentClass} on topics: ${topicStr}. Difficulty: ${mode === "exam" ? "Hard, Board Exam level, with tricky distractors" : "Medium"}. Return ONLY in this exact format, 1 per line, no extra text:\nQ: <question> | A: <opt1> | B: <opt2> | C: <opt3> | D: <opt4> | Correct: <A/B/C/D> | Explain: <1 line why correct + why others wrong> | Topic: <topic>\nDo 10 lines.`;
    const aiText = await sendMessage(id, buildAdaptivePrompt(prompt), "chat"); setCreatorStatus(null);
    const lines = (aiText || "").split("\n").filter(l => l.includes("Q:") && l.includes("Correct:"));
    const parsed = lines.slice(0, 10).map(l => { const get = (k: string) => { const m = l.split(k)[1]?.split("|")[0]?.trim() || ""; return m; }; const correctLetter = get("Correct:").charAt(0).toUpperCase(); const correctIdx = ["A", "B", "C", "D"].indexOf(correctLetter); return { q: get("Q:"), options: [get("A:"), get("B:"), get("C:"), get("D:")], correct: correctIdx >= 0 ? correctIdx : 0, explain: get("Explain:"), topic: get("Topic:") || "General" }; }).filter(q => q.q && q.options.every(o => o));
    if (parsed.length >= 3) { setMcqQuiz(parsed); setMcqIndex(0); setMcqScore(0); setMcqSelected(null); setMcqShowAnswer(false); setMcqDone(false); setMcqActive(true); setMcqTimeLeft(mode === "exam" ? 60 : 120); setShowResumeQuiz(false); }
    else alert("MCQ generation failed, try again.");
  };
  const selectMcq = (idx: number) => { if (mcqShowAnswer) return; setMcqSelected(idx); if (examMode === "practice") setMcqShowAnswer(true); };
  const handleMcqNext = async (wasCorrect?: boolean) => {
    const isCorrect = wasCorrect !== undefined ? wasCorrect : (mcqSelected === mcqQuiz[mcqIndex]?.correct); let nextScore = mcqScore;
    if (isCorrect) nextScore = mcqScore + 1; else if (examMode === "exam" && mcqSelected !== null) nextScore = mcqScore - 0.25; setMcqScore(nextScore);
    if (mcqIndex + 1 >= mcqQuiz.length) { setMcqActive(false); setMcqDone(true); const finalPct = Math.round((Math.max(0, nextScore) / mcqQuiz.length) * 100); if (finalPct >= 80 && aetherLevel < 6) { const nl = aetherLevel + 1; setAetherLevel(nl); localStorage.setItem(getLevelKey(studentName), String(nl)); } await fetch(`/api/quiz?student=${encodeURIComponent(studentName)}`, { method: "DELETE" }).catch(() => {}); localStorage.removeItem(`aether_quiz_${studentName}`); }
    else { setMcqIndex(mcqIndex + 1); setMcqSelected(null); setMcqShowAnswer(false); setMcqTimeLeft(examMode === "exam" ? 60 : 120); }
  };

  const generateReport = () => {
    const done = homework.filter(h => h.done); const pending = homework.filter(h => !h.done);
    const today = new Date().toLocaleDateString("en-PK", { day: "numeric", month: "short" }); const aiReplies = msgs.filter(m => m.role === "assistant").length;
    const realMinutes = Math.min(msgs.filter(m => m.role === "user").length * 1, 45); const weakList = weakTopics.filter(w => !w.mastered).map(w => w.topic).join(", ") || "None";
    let report = `📚 ${displayName} - ${studentClass} - ${today}\n`; report += `━━━━━━━━━━━━━━━\n`;
    if (homework.length === 0) report += `📓 No Diary Today - General Study\n`; else { report += `✅ Done: ${done.length}/${homework.length}\n`; if (done.length) done.forEach(h => report += `  • ${h.task}${h.score ? ` (${h.score})` : ""}\n`); report += `❌ Pending: ${pending.length}\n`; if (pending.length) pending.forEach(h => report += `  • ${h.task}\n`); }
    report += `⭐ Best Today: ${getBestTopic()}\n`; report += `⚠️ Weak Topics: ${weakList}\n`; report += `🧠 Aether Level: ${aetherLevel} - ${getLevelProfile().label}\n`; report += `💭 My Memory: ${myMemory || "None"}\n`;
    if (mcqQuiz.length > 0) report += `📝 Last MCQ Score: ${Math.round((Math.max(0, mcqScore) / mcqQuiz.length) * 100)}% (${mcqQuiz.length} Qs, ${examMode === "exam" ? "Exam Mode" : "Practice"})\n`;
    report += `⏱️ Study Time: ~${realMinutes} min | 💬 Aether Answers: ${aiReplies}\n`; report += `🎯 Tomorrow: ${pending.length ? `Finish: ${pending[0].task}` : weakTopics.filter(w => !w.mastered)[0] ? `Revise Weak: ${weakTopics.filter(w => !w.mastered)[0].topic}` : "New diary + Revision"}\n`; report += `━━━━━━━━━━━━━━━\n`; report += `Sent via AetherPulse Tutor - Dedicated to Nishaal`; return report;
  };
  const generateWeeklyReport = () => {
    const done = homework.filter(h => h.done).length; const total = homework.length;
    let report = `📊 WEEKLY REPORT - ${displayName} - ${studentClass}\n`; report += `━━━━━━━━━━━━━━━\n`;
    if (total === 0) report += `📓 No Diary This Week - General Study Only\n`; else { report += `📚 This Week: ${total} tasks, ✅ ${done} done\n`; report += `📈 Completion: ${Math.round((done / total) * 100)}%\n`; }
    report += `⏱️ Study Time: ~${studyMinutes} min today\n`; report += `⭐ Best Topic: ${getBestTopic()}\n`; report += `⚠️ Weak Topic: ${getWeakTopic()}\n`; report += `🧠 Level: ${aetherLevel}\n`; report += `🎯 Next Week Focus: ${homework.filter(h => !h.done)[0]?.task || "New topics + Revision"}\n`; report += `🏆 Streak: Keep going!\n`; report += `━━━━━━━━━━━━━━━\n`; report += `Sent via AetherPulse Tutor - Dedicated to Nishaal`; return report;
  };
  const generateAlertReport = () => { const pending = homework.filter(h => !h.done); let report = `⚠️ ALERT - ${displayName} - ${studentClass}\n`; report += `Homework not finished yet - ${pending.length} pending at 6 PM\n`; pending.forEach(h => report += `• ${h.task}\n`); report += `\nPlease check - Aether is ready to help finish it.`; return report; };
  const openWhatsApp = (reportText: string, key: string) => { if (!parentNumber.trim()) { setShowParentSetup(true); alert("Please add the parent WhatsApp number first."); return; } let num = parentNumber.replace(/[^0-9]/g, ""); if (num.startsWith("0")) num = "92" + num.slice(1); localStorage.setItem(key, "1"); setReportReady(false); setWeeklyReady(false); setPendingAlert(false); window.open(`https://wa.me/${num}?text=${encodeURIComponent(reportText)}`, "_blank"); };
  const sendReportToParent = async () => { const date = new Date().toDateString(); try { const cached = await fetch(`/api/report?student=${encodeURIComponent(displayName)}&type=daily&date=${encodeURIComponent(date)}`).then(r => r.json()); if (cached.report) { openWhatsApp(cached.report, "aether_report_sent_" + date); return; } } catch {} const report = generateReport(); try { await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: displayName, type: "daily", date, report }) }); } catch {} openWhatsApp(report, "aether_report_sent_" + date); };
  const sendWeeklyToParent = async () => { const date = new Date().toDateString(); try { const cached = await fetch(`/api/report?student=${encodeURIComponent(displayName)}&type=weekly&date=${encodeURIComponent(date)}`).then(r => r.json()); if (cached.report) { openWhatsApp(cached.report, "aether_weekly_sent_" + date); return; } } catch {} const report = generateWeeklyReport(); try { await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student: displayName, type: "weekly", date, report }) }); } catch {} openWhatsApp(report, "aether_weekly_sent_" + date); };
  const sendAlertToParent = () => openWhatsApp(generateAlertReport(), "aether_alert_sent_" + new Date().toDateString());
  const startAutoQuiz = async () => { setQuizReady(false); setQuizSent(true); const topics = homework.map(h => h.task).join(", "); await send(`Make a short 5-question quiz from these topics: ${topics}. Give 1 question at a time, easy words, with answers at the end.`); };
  const startRevision = async () => { const t = revision; setRevision(null); if (t) await send(`Revise yesterday topics with 3 quick questions: ${t}. Ask one by one.`); };
  const handleFile = async (f: File) => {
    setAttached(f.name); setReadingFile(true);
    try {
      const name = f.name.toLowerCase();
      if (f.type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv") || name.endsWith(".json")) { const txt = await f.text(); const cleaned = `File: ${f.name}\n${txt.slice(0, 12000)}`; setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned); addHomeworkFromDiary(txt); setReadingFile(false); return; }
      if (name.endsWith(".pdf") || f.type === "application/pdf") { const arrayBuffer = await f.arrayBuffer(); const pdfjs: any = await import("pdfjs-dist"); pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`; const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise; let fullText = ""; for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) { const page = await pdf.getPage(i); const content = await page.getTextContent(); const pageText = content.items.map((it: any) => it.str).join(" "); fullText += `\nPage ${i}: ${pageText}`; } if (!fullText.trim()) fullText = "PDF has no selectable text. It may be a scanned image. Try uploading as image."; const cleaned = `File: ${f.name}\n${fullText.slice(0, 12000)}`; setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned); addHomeworkFromDiary(fullText); setReadingFile(false); return; }
      if (name.endsWith(".docx")) { const arrayBuffer = await f.arrayBuffer(); const mammoth: any = await import("mammoth"); const result = await mammoth.extractRawText({ arrayBuffer }); const txt = result.value || "Could not read Word file."; const cleaned = `File: ${f.name}\n${txt.slice(0, 12000)}`; setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned); addHomeworkFromDiary(txt); setReadingFile(false); return; }
      if (name.endsWith(".doc")) { alert("Old .doc format. Please save as .docx or PDF and upload again for best reading."); setReadingFile(false); return; }
      if (f.type.startsWith("image/") || name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png") || name.endsWith(".webp") || name.endsWith(".heic")) {
        const base64 = await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as string); reader.readAsDataURL(f); });
        const res = await fetch("/api/read-file", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageBase64: base64, fileName: f.name, mode: "read" }) }).then(r => r.json());
        if (res.text) { const cleaned = `[Image Read: ${f.name}]\n${res.text}`; setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned); addHomeworkFromDiary(res.text); setReadingFile(false); return; }
        try { const Tesseract: any = await import("tesseract.js"); const { data } = await Tesseract.recognize(base64, "eng+urd", { logger: () => {} }); const ocrText = data.text || "Could not read text from image. Try a clearer photo with good light."; const cleaned = `[Image Read (OCR): ${f.name}]\n${ocrText}`; setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned); addHomeworkFromDiary(ocrText); } catch { setText(prev => prev + `\n[Image: ${f.name} - Could not read text. Try a clearer photo.]`); }
        setReadingFile(false); return;
      }
      setText(prev => prev ? prev + ` [Attached: ${f.name} - ${f.type || "file"}]` : `[Attached: ${f.name}]`);
    } catch (e) { setText(prev => prev + ` [Attached: ${f.name} - Could not read file]`); }
    setReadingFile(false);
  };
  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); return; }
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    const rec = new SR(); recogRef.current = rec; rec.lang = tutorLangRef.current; rec.interimResults = false; rec.continuous = false;
    rec.onresult = async (e: any) => { const spoken = e.results[0][0].transcript; setListening(false); if (spoken) { const dl = detectLanguage(spoken); tutorLangRef.current = dl; setTutorLang(dl); if (handsFreeRef.current) await send(spoken); else setText((prev) => (prev ? prev + " " + spoken : spoken)); } };
    rec.onerror = () => setListening(false); rec.onend = () => setListening(false); rec.start(); setListening(true);
  };
  const toggleHandsFree = () => { const next = !handsFree; setHandsFree(next); handsFreeRef.current = next; if (next) setTimeout(() => toggleVoice(), 300); else { try { recogRef.current?.stop(); } catch {} stopAllSpeech(); setListening(false); } };

  if (!hydrated) return <div className="p-6 text-white">Loading...</div>;
  if (!galaxy) return <div className="p-6 text-white">Galaxy not found. <Link href="/" className="underline">Home</Link></div>;

  return (
    <div className="h-[100dvh] bg-[#080b12] text-white w-full max-w-3xl mx-auto flex flex-col overflow-hidden select-text relative">
      <header className="p-3 sm:p-4 border-b border-white/10 shrink-0 bg-[#080b12] z-10">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0"><img src="/icon-512.png" alt="AetherPulse" className="w-7 h-7 rounded-full object-cover" /><span className="text-sm text-white/50">Back</span></Link>
          {handsFree && <span className="ml-auto text-[11px] bg-green-600 px-2 py-1 rounded-full">Hands-Free ON</span>}
          {socraticOn && <span className="ml-auto text-[11px] bg-purple-600 px-2 py-1 rounded-full">❓ Socratic ON</span>}
          {galaxy.id !== "tutor" && (<button onClick={handleDeleteThisGalaxy} className="ml-auto text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full">🗑 Delete Galaxy</button>)}
        </div>
        <h1 className="text-lg sm:text-xl font-bold mt-2 truncate select-text">{galaxy.name}</h1>
        <p className="text-xs text-white/60 truncate select-text">{galaxy.summary || "Ask anything."}</p>
        {isTutor && (
<div className="flex gap-2 mt-2 flex-wrap">
  <span className="text-[11px] bg-violet-600/30 border border-violet-400/40 px-2 py-1 rounded-full">🧠 {getLevelProfile().label}</span>
  <span className="text-[11px] bg-amber-500/20 border border-amber-400/40 px-2 py-1 rounded-full">⭐ Streak: {correctStreak}/3 to Level Up</span>
  {isHigherSecondary() && <span className="text-[11px] bg-red-600/30 border border-red-400/40 px-2 py-1 rounded-full">📝 Board Exam Mode ON</span>}
    <button onClick={() => setShowMemory(!showMemory)} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">💭 My Memory: {myMemory ? myMemory.split("|").length + " facts" : "Empty"}</button>
  </div>
  <div>
        {teach && <TeachMode steps={[{id:"ask-box", title:"Ask Anything", text:"Type your question here", speak:"Type your question here"}, {id:"mic-btn", title:"Speak", text:"Tap mic to speak", speak:"Tap mic to speak"}, {id:"controls-btn", title:"Tools", text:"Tap to see Tools", speak:"Tap to see Tools"}]} onDone={()=>setTeach(false)}></TeachMode>}
    </div>
  );
}
      {id:"ask-box", title:"Ask Anything", text:"Type your question here, like 'Weather in D.I.Khan'", speak:"Type your question here"},
      {id:"mic-btn", title:"Speak", text:"Tap mic to speak instead of typing", speak:"Tap mic to speak"},
      {id:"controls-btn", title:"Tools", text:"Tap to see Tutor Tools, Homework, Parent Setup", speak:"Tap to see tools"},
    ]} onDone={()=>setTeach(false)} />}
  </div>
    {blackHoleMode && <p className="text-[11px] text-violet-300 mt-1">Black Hole Mode - Truth Check</p>}
        {socraticOn && <p className="text-[11px] text-purple-300 mt-1">❓ Socratic Mode - Aether jawab nahi dega, sirf sawal poochega</p>}
      </header>

      {showMemory && (
        <div className="mx-3 mt-2 bg-white/5 border border-white/10 rounded-xl p-3 text-xs">
          <p className="font-medium">💭 My Memory - Private to {displayName} only</p>
          <textarea value={myMemory} onChange={e => setMyMemory(e.target.value)} placeholder={`Example: ${displayName} likes cats | Weak in Math | Favourite colour pink | Remember: Exam on Friday`} className="w-full mt-2 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none min-h-[60px]" />
          <div className="flex gap-2 mt-2"><button onClick={saveMemory} className="flex-1 bg-violet-600 py-2 rounded-lg">Save My Memory</button><button onClick={clearMemory} className="px-3 bg-red-600/70 py-2 rounded-lg">Clear</button></div>
          <p className="text-[11px] text-white/50 mt-1">Each student has separate memory in Redis. Changing name loads that student's memory.</p>
        </div>
      )}
      {showResumeQuiz && (
        <div className="mx-3 mt-2 bg-amber-500/20 border border-amber-400/40 rounded-xl p-3 text-xs">
          <p className="font-medium">🔄 MCQ Paused - Continue?</p>
          <p className="text-white/70 mt-1">You left at Q {(window as any).__resumeQuiz?.mcqIndex + 1} / {(window as any).__resumeQuiz?.mcqQuiz?.length} • Score: {(window as any).__resumeQuiz?.mcqScore}</p>
          <div className="flex gap-2 mt-2"><button onClick={() => startMcqQuiz((window as any).__resumeQuiz.examMode, (window as any).__resumeQuiz)} className="flex-1 bg-amber-500 text-black py-2 rounded-lg">▶️ Resume Quiz</button><button onClick={async () => { setShowResumeQuiz(false); await fetch(`/api/quiz?student=${encodeURIComponent(studentName)}`, { method: "DELETE" }); }} className="px-3 bg-white/10 py-2 rounded-lg">Start New</button></div>
        </div>
      )}
      {showResumeVoice && (
        <div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs">
          <p className="font-medium">🎤 Voice Quiz Paused - Continue?</p>
          <p className="text-white/70 mt-1">You left at Q {(window as any).__resumeVoice?.quizIndex + 1} / {(window as any).__resumeVoice?.voiceQuiz?.length} • Score: {(window as any).__resumeVoice?.quizScore}</p>
          <div className="flex gap-2 mt-2"><button onClick={() => startVoiceQuiz((window as any).__resumeVoice)} className="flex-1 bg-violet-600 py-2 rounded-lg">▶️ Resume Voice Quiz</button><button onClick={async () => { setShowResumeVoice(false); await fetch(`/api/voice-quiz?student=${encodeURIComponent(studentName)}`, { method: "DELETE" }); }} className="px-3 bg-white/10 py-2 rounded-lg">Start New</button></div>
        </div>
      )}
      {revision && (<div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs"><p className="font-medium">Yesterday Revision Ready</p><p className="text-white/70 mt-1 truncate">{revision}</p><div className="flex gap-2 mt-2"><button onClick={startRevision} className="bg-violet-600 px-3 py-1.5 rounded-full">Start Revision</button><button onClick={() => setRevision(null)} className="bg-white/10 px-3 py-1.5 rounded-full">Skip</button></div></div>)}
      {mcqActive && mcqQuiz.length > 0 && (
        <div className="mx-3 mt-2 bg-white/5 border border-white/10 rounded-xl p-3 text-xs">
          <div className="flex justify-between items-center"><p className="font-medium">{examMode === "exam" ? "📝 EXAM MODE - Timed" : "📝 MCQ Practice"} - Q {mcqIndex + 1}/{mcqQuiz.length}</p><span className={`px-2 py-1 rounded-full ${mcqTimeLeft < 15 ? "bg-red-600" : "bg-white/10"}`}>⏱️ {mcqTimeLeft}s</span></div>
          <p className="text-white/50 mt-1">Score: {mcqScore.toFixed(2)} {examMode === "exam" ? "• -0.25 on wrong" : ""}</p>
          <p className="mt-2 text-[15px] leading-relaxed font-medium">{mcqQuiz[mcqIndex].q}</p>
          <p className="text-white/50">Topic: {mcqQuiz[mcqIndex].topic}</p>
          <div className="space-y-2 mt-3">{mcqQuiz[mcqIndex].options.map((opt, i) => { const isCorrect = mcqShowAnswer && i === mcqQuiz[mcqIndex].correct; const isWrongSel = mcqShowAnswer && mcqSelected === i && i !== mcqQuiz[mcqIndex].correct; const isSel = mcqSelected === i; return (<button key={i} onClick={() => selectMcq(i)} className={`w-full text-left px-3 py-2.5 rounded-lg border ${isCorrect ? "bg-green-600 border-green-400" : isWrongSel ? "bg-red-600/70 border-red-400" : isSel ? "bg-violet-600 border-violet-400" : "bg-white/5 border-white/10"}`}><b>{["A", "B", "C", "D"][i]}.</b> {opt} {isCorrect ? "✅" : isWrongSel ? "❌" : ""}</button>); })}</div>
          {mcqShowAnswer && (<div className="mt-2 bg-blue-600/20 border border-blue-400/30 rounded-lg p-2"><b>Explanation:</b> {mcqQuiz[mcqIndex].explain}</div>)}
          <button onClick={() => handleMcqNext()} disabled={mcqSelected === null} className="w-full mt-3 bg-violet-600 py-2.5 rounded-lg disabled:opacity-40">{mcqIndex + 1 >= mcqQuiz.length ? "Finish Exam → See Result" : "Next Question →"}</button>
        </div>
      )}
      {mcqDone && (<div className="mx-3 mt-2 bg-green-600/20 border border-green-400/40 rounded-xl p-3 text-xs text-center"><p className="font-bold text-[14px]">🎉 MCQ Result: {Math.round((Math.max(0, mcqScore) / mcqQuiz.length) * 100)}%</p><p>Score: {Math.max(0, mcqScore).toFixed(2)} / {mcqQuiz.length} • Mode: {examMode === "exam" ? "Exam (Timed + Negative)" : "Practice"}</p><div className="flex gap-2 mt-2"><button onClick={() => startMcqQuiz(examMode)} className="flex-1 bg-violet-600 py-2 rounded-lg">Retry New MCQs</button><button onClick={() => setMcqDone(false)} className="px-3 bg-white/10 py-2 rounded-lg">Close</button></div></div>)}
      {weakTopics.filter(w => !w.mastered).length > 0 && (<div className="mx-3 mt-2 bg-amber-500/20 border border-amber-400/40 rounded-xl p-3 text-xs"><p className="font-medium">⚠️ Weak Topics - Needs Revision ({weakTopics.filter(w => !w.mastered).length})</p>{weakTopics.filter(w => !w.mastered).map(w => (<div key={w.topic} className="flex justify-between items-center mt-2 gap-2"><span className="truncate">{w.topic} <span className="text-white/50">• Asked {w.count}x</span></span><div className="flex gap-1 shrink-0"><button onClick={() => reviseWeakTopic(w.topic)} className="bg-violet-600 px-2 py-1 rounded-full">Revise</button><button onClick={() => markMastered(w.topic)} className="bg-green-600 px-2 py-1 rounded-full">✅ Mastered</button></div></div>))}</div>)}
      {weakTopics.filter(w => w.mastered).length > 0 && (<div className="mx-3 mt-2 bg-green-600/10 border border-green-400/30 rounded-xl p-2 text-[11px] text-green-300">🏆 Mastered: {weakTopics.filter(w => w.mastered).map(w => w.topic).join(", ")}</div>)}
      {quizActive && voiceQuiz.length > 0 && (<div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs"><p className="font-medium">🎤 Voice Quiz - Q {quizIndex + 1}/{voiceQuiz.length} • Score: {quizScore}</p><p className="mt-2 text-[14px] leading-relaxed">{voiceQuiz[quizIndex].q}</p><p className="text-white/50 mt-1">Topic: {voiceQuiz[quizIndex].topic}</p><div className="flex gap-2 mt-2"><button onClick={() => speakInTutorLang(voiceQuiz[quizIndex].q, tutorLangRef.current)} className="bg-white/10 px-3 py-1.5 rounded-full">🔊 Speak Again</button><button onClick={toggleVoice} className="bg-white/10 px-3 py-1.5 rounded-full">🎤 Answer by Voice</button></div><div className="flex gap-2 mt-2"><button onClick={() => answerQuiz(true)} className="flex-1 bg-green-600 py-2 rounded-lg">✅ Correct</button><button onClick={() => answerQuiz(false)} className="flex-1 bg-red-600/70 py-2 rounded-lg">❌ Wrong</button></div></div>)}
      {quizDone && (<div className="mx-3 mt-2 bg-green-600/20 border border-green-400/40 rounded-xl p-3 text-xs text-center">🎉 Quiz Done! Score: {quizScore}/{voiceQuiz.length} {quizScore >= 4 ? "• ⭐ Mastered Weak Topics!" : "• Keep revising weak topics"}<button onClick={() => setQuizDone(false)} className="block mx-auto mt-2 bg-white/10 px-3 py-1 rounded-full">Close</button></div>)}
      {pendingAlert && (<div className="mx-3 mt-2 bg-red-600/20 border border-red-400/40 rounded-xl p-3 text-xs flex justify-between items-center"><span>⚠️ {homework.filter(h => !h.done).length} homework pending at 6 PM - Alert Parent?</span><button onClick={sendAlertToParent} className="bg-red-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Alert Parent</button></div>)}
      {reportReady && (<div className="mx-3 mt-2 bg-green-600/20 border border-green-400/40 rounded-xl p-3 text-xs flex justify-between items-center"><span>Daily Report is ready for Parent</span><button onClick={sendReportToParent} className="bg-green-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Send Now</button></div>)}
      {weeklyReady && (<div className="mx-3 mt-2 bg-blue-600/20 border border-blue-400/40 rounded-xl p-3 text-xs flex justify-between items-center"><span>📊 Weekly Report ready - Sunday Summary</span><button onClick={sendWeeklyToParent} className="bg-blue-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Send Weekly</button></div>)}
      {quizReady && (<div className="mx-3 mt-2 bg-amber-500/20 border border-amber-400/40 rounded-xl p-3 text-xs flex justify-between items-center"><span>All homework done. Auto Quiz is ready.</span><button onClick={startAutoQuiz} className="bg-amber-500 text-black px-3 py-1.5 rounded-full ml-2 shrink-0">Start Quiz</button></div>)}
      {creatorStatus && (<div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs text-center">{creatorStatus}</div>)}
      {lastFile && lastFile.format !== "image" && (<div className="mx-3 mt-2 bg-emerald-600/20 border border-emerald-400/40 rounded-xl p-3 text-xs flex justify-between items-center"><span>✅ {lastFile.format.toUpperCase()} ready: {lastFile.title.slice(0, 30)} - Check Downloads folder</span><button onClick={() => setLastFile(null)} className="bg-white/10 px-2 py-1 rounded-full ml-2 shrink-0">Hide</button></div>)}
      {generatingImage && <div className="mx-3 mt-2 bg-white/5 rounded-xl p-3 text-xs text-center">Generating image... please wait</div>}
      {generatedImage && (<div className="mx-3 mt-2 bg-white/5 rounded-xl p-3"><img src={generatedImage} alt="Generated" className="w-full rounded-lg" /><div className="flex gap-2 mt-2"><a href={generatedImage} download="aether-image.jpg" className="flex-1 bg-violet-600 text-center py-2 rounded-lg text-xs">Download Image</a><button onClick={() => setGeneratedImage(null)} className="px-3 bg-white/10 py-2 rounded-lg text-xs">Close</button></div></div>)}

      <div ref={scrollRef} className="flex-1 min-h-0 p-3 sm:p-4 space-y-3 overflow-y-auto select-text" style={{ height: "70vh" }}>
        {msgs.length === 0 && <div className="bg-white/5 rounded-xl p-4 text-xs text-white/70 select-text">Try Creator: Ask for PPT, PDF, Word, Excel, CSV, Graph, Photo.<br />Example: Make PPT on Photosynthesis</div>}
        {msgs.length > 10 && !showAll && <button onClick={() => setShowAll(true)} className="w-full text-xs text-violet-300 bg-white/5 py-2.5 rounded-full">Load {msgs.length - 10} older messages</button>}
        {visibleMsgs.map(m => (
          <div key={m.id} className={`rounded-2xl p-3 max-w-[92%] sm:max-w-[90%] ${m.role === "user" ? "bg-violet-600 ml-auto" : "bg-white/5"}`}>
            {m.source === "local" && m.role === "assistant" && <div className="text-[11px] text-amber-300 mb-1">Offline / Local - AI not connected</div>}
            {m.source === "ai" && <div className="text-[11px] text-emerald-300 mb-1">Source: AI</div>}
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words select-text" style={{ userSelect: "text" }}>{m.text}</p>
            {m.blackHole && (<div className="mt-3 text-xs space-y-2 border-t border-white/10 pt-2 select-text"><div><b>Claims:</b>{m.blackHole.claims.map((c, i) => (<div key={i} className="text-white/80 select-text">• {c.claim} — <span className="text-white/50">Evidence: {c.evidence} • {c.sourceNote}</span></div>))}</div><div><b>Confidence:</b> {m.blackHole.confidence}%</div><div><b>Strongest counter-view:</b> {m.blackHole.counterView}</div><div><b>What we don&apos;t know:</b> {m.blackHole.unknown}</div><div><b>Next step:</b> {m.blackHole.nextStep}</div></div>)}
            {m.role === "assistant" && !blackHoleMode && (<div className="flex gap-2 mt-2 text-xs"><button onClick={() => speakInTutorLang(m.text.slice(0, 1500))} className="bg-white/10 px-2 py-1 rounded">Listen</button><button onClick={() => copyText(m.text, m.id)} className="bg-white/10 px-2 py-1 rounded">{copiedId === m.id ? "✅ Copied" : "📋 Copy"}</button><button onClick={regenerate} className="bg-white/10 px-2 py-1 rounded">🔄 Regenerate</button>{speaking && <button onClick={stopAllSpeech} className="bg-red-600 px-2 py-1 rounded">Stop</button>}</div>)}
          </div>
        ))}
        {isStreaming && streamingText && (<div className="rounded-2xl p-3 max-w-[92%] bg-white/5"><div className="text-[11px] text-violet-300 mb-1">Aether is typing... ▌</div><p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{streamingText}<span className="animate-pulse">▌</span></p><button onClick={stopStreaming} className="mt-2 bg-red-600 px-2 py-1 rounded text-xs">⏹ Stop</button></div>)}
        {sending && !isStreaming && <div className="text-xs text-white/50">{blackHoleMode ? "Black Hole is checking..." : "Thinking..."}</div>}
        {listening && <div className="text-xs text-red-400">Listening... speak now</div>}
        {speaking && <div className="text-xs text-amber-300">Aether is speaking...</div>}
      </div>

      <div className="shrink-0 bg-[#080b12]/95 backdrop-blur border-t border-white/10 p-3 max-h-[30vh] overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => setShowControls(!showControls)} data-teach-id="controls-btn" className="w-full text-xs text-white/60 bg-white/5 py-2 rounded-full mb-2">{showControls ? "Hide Controls - Expand Reading" : "Show Controls / Homework / Parent"}</button>
{showControls && (
<>
            <>
              {attached && (<div className="flex items-center gap-2 pb-2 flex-wrap"><span className="text-xs bg-violet-600/20 text-violet-200 px-3 py-1 rounded-full truncate">{attached}</span>{readingFile && <span className="text-xs text-amber-300">Reading file... Homework will be made automatically.</span>}<button onClick={() => setAttached(null)} className="text-xs text-red-400">Remove</button></div>)}
              <div className="flex gap-2 mb-2 flex-wrap items-center">
                <span className="px-3 py-1.5 rounded-full text-xs bg-amber-500 text-black font-medium">Tutor ON</span>
                <button onClick={() => setAutoSpeak(!autoSpeak)} className={`px-3 py-1.5 rounded-full text-xs ${autoSpeak ? "bg-emerald-600" : "bg-white/10"}`}>{autoSpeak ? "Auto Voice ON" : "Auto Voice OFF"}</button>
                <button onClick={toggleHandsFree} className={`px-3 py-1.5 rounded-full text-xs ${handsFree ? "bg-green-600" : "bg-white/10"}`}>{handsFree ? "Hands-Free ON" : "Hands-Free"}</button>
                <button onClick={() => setShowParentSetup(!showParentSetup)} className="px-3 py-1.5 rounded-full text-xs bg-white/10">Parent: {parentNumber ? parentNumber : "Add WhatsApp"}</button>
                <button onClick={sendReportToParent} className="px-3 py-1.5 rounded-full text-xs bg-green-600 font-medium">Send Report to Parent</button>
                <button onClick={sendWeeklyToParent} className="px-3 py-1.5 rounded-full text-xs bg-blue-600 font-medium">Send Weekly Report</button>
                {!isHigherSecondary() && <button onClick={() => startVoiceQuiz()} className="px-3 py-1.5 rounded-full text-xs bg-violet-600 font-medium">🎤 Voice Quiz</button>}
                {isHigherSecondary() && (<><button onClick={() => startMcqQuiz("practice")} className="px-3 py-1.5 rounded-full text-xs bg-blue-600 font-medium">📝 MCQ Practice</button><button onClick={() => startMcqQuiz("exam")} className="px-3 py-1.5 rounded-full text-xs bg-red-600 font-medium">⏱️ MCQ Exam (Timed)</button></>)}
                {isHigherSecondary() && <button onClick={() => send(`Make a Board Exam Practice Paper for ${studentClass} on topics: ${homework.map(h => h.task).join(", ") || getBestTopic()}. 10 MCQs + 3 Short Questions + 1 Long Question, with marking scheme. Board style.`)} className="px-3 py-1.5 rounded-full text-xs bg-amber-500 text-black font-medium">📄 Practice Paper</button>}
                <button onClick={() => setShowMemory(!showMemory)} className="px-3 py-1.5 rounded-full text-xs bg-white/10">💭 My Memory</button>
              </div>
              {showParentSetup && (
                <div className="bg-white/5 rounded-xl p-3 mb-2 space-y-2">
                  <p className="text-xs font-medium">Student Profile - For Global Use</p>
                  <input value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Student name - e.g. Nishaal, Ali, Sara" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <input value={studentClass} onChange={e => setStudentClass(e.target.value)} placeholder="Class - e.g. Class 1 or Class 10 or Class 12" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <input value={parentNumber} onChange={e => setParentNumber(e.target.value)} placeholder="Parent WhatsApp - e.g. 03001234567" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <button onClick={saveParentSettings} className="w-full bg-violet-600 py-2 rounded-lg text-xs">Save Profile</button>
                  <p className="text-[11px] text-white/50">Changing name loads that student's own Memory, Weak Topics & Level from Redis. Other students not affected.</p>
                </div>
              )}
              {homework.length > 0 && (
                <div className="bg-white/5 rounded-xl p-3 mb-2">
                  <div className="flex justify-between items-center mb-2"><p className="text-xs font-medium">Today Homework - {displayName}</p><span className="text-xs text-emerald-300">{homework.filter(h => h.done).length}/{homework.length} Done</span></div>
                  {homework.map(h => (<label key={h.id} className="flex items-center gap-2 py-1.5 text-xs"><input type="checkbox" checked={h.done} onChange={() => setHomework(prev => prev.map(x => x.id === h.id ? { ...x, done: !x.done } : x))} className="w-4 h-4 accent-green-500" /><span className={h.done ? "line-through text-white/50" : ""}>{h.task}</span></label>))}
                  <div className="flex gap-2 mt-2"><button onClick={sendReportToParent} className="flex-1 bg-green-600 py-2 rounded-lg text-xs">Send WhatsApp Report</button><button onClick={sendWeeklyToParent} className="flex-1 bg-blue-600 py-2 rounded-lg text-xs">Send Weekly</button><button onClick={() => { const t = prompt("Enter new homework:"); if (t) setHomework(prev => [...prev, { id: String(Date.now()), task: t, done: false }]); }} className="px-3 bg-white/10 py-2 rounded-lg text-xs">+ Add</button>{homework.every(h => h.done) && <button onClick={startAutoQuiz} className="px-3 bg-amber-500 text-black py-2 rounded-lg text-xs">Start Quiz</button>}</div>
                </div>
              )}

              {/* AUTOMATED TOOLS - Only 1 open at a time, rest hidden */}
<div className="space-y-2 mt-2">
  <p className="text-[11px] text-white/50">More Tools - Tap to open 1, Aether keeps rest hidden</p>
  {([
  { id: "voice", label: "🎤 Voice Coach", el: <VoiceCoach student={displayName} studentClass={studentClass} topic={voiceCoachTopic} /> },
    { id: "diagram", label: "📊 Auto-Diagram", el: <AutoDiagram topic={voiceCoachTopic} studentClass={studentClass} /> },
    { id: "experiment", label: "🧪 Experiment Video", el: <ExperimentVideo student={displayName} studentClass={studentClass} /> },
    { id: "chapter", label: "📚 Chapter Brain - Sirf Kitab Se", el: <ChapterBrain student={displayName} studentClass={studentClass} /> },
    { id: "camera", label: "📷 Live Camera", el: <LiveCamera student={displayName} studentClass={studentClass} /> },
    { id: "screen", label: "🖥️ Screen Share", el: <ScreenShare studentClass={studentClass} /> },
    { id: "visual", label: "👁️ Visual Memory", el: <VisualMemory student={displayName} /> },
    { id: "highlight", label: "✨ Highlight Cam", el: <HighlightCam studentClass={studentClass} /> },
    { id: "proactive", label: "🤖 Proactive Agent", el: <ProactiveAgent student={displayName} studentClass={studentClass} /> },
    { id: "flash", label: "🃏 Flashcards", el: <Flashcards studentClass={studentClass} topic={voiceCoachTopic} /> },
{ id: "podcast", label: "🎧 Podcast", el: <Podcast student={displayName} studentClass={studentClass} topic={voiceCoachTopic} /> },
{ id: "plan", label: "📅 Study Plan", el: <StudyPlan studentClass={studentClass} topic={voiceCoachTopic} /> },
{ id: "socratic", label: "❓ Socratic Mode", el: <SocraticMode studentClass={studentClass} topic={voiceCoachTopic} /> },
{ id: "oral", label: "🎙️ Oral Mock Exam", el: <OralMockExam studentClass={studentClass} topic={voiceCoachTopic} /> },
{ id: "tools", label: "🛠️ Tools", el: <ToolsWidget studentClass={studentClass} topic={voiceCoachTopic} /> },
  ] as any).map((t: any) => (
    <div key={t.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <button onClick={() => setOpenTool(openTool === t.id ? null : t.id)} className="w-full text-left px-3 py-2.5 text-xs flex justify-between">
        <span>{t.label}</span><span>{openTool === t.id ? "▲" : "▼"}</span>
      </button>
      {openTool === t.id && <div className="px-2 pb-2">{t.el}</div>}
    </div>
  ))}
      </div>
  </>
)}
          <div className="flex gap-2 items-center">
            <button onClick={toggleVoice} data-teach-id="mic-btn" className={`w-11 h-11 rounded-full shrink-0 text-lg ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "Stop" : "Mic"}</button>
            <div data-teach-id="ask-box"><ChatInput value={text} onChange={setText} onSend={() => send()} placeholder={blackHoleMode ? "Paste a claim to check..." : isHigherSecondary() ? "Ask Board-style... e.g. Explain Newton's 2nd Law + MCQs" : `Ask Tutor... e.g. Hi, my name is ${displayName}`} buttonText="Send" onFile={handleFile} /></div>
          </div>
          {handsFree && <div className="text-xs mt-2 text-green-300">Hands-Free: Aether speaks, then listens automatically. Just talk.</div>}
        </div>
      </div>
      <button onClick={toggleBlackHole} title={blackHoleMode ? "Black Hole ON - Tap to turn OFF" : "Black Hole - Truth Check"} className={`fixed bottom-24 right-3 z-50 w-9 h-9 rounded-full text-[13px] flex items-center justify-center shadow-lg border ${blackHoleMode ? "bg-black text-white border-violet-400" : "bg-white/10 text-white/60 border-white/10"}`}>{blackHoleMode ? "●" : "○"}</button>
    </div>
  );
            }
