"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Flashcards from "@/components/Flashcards";
import MCQExam from "@/components/MCQExam";
import VoiceQuiz from "@/components/VoiceQuiz";
import ParentHub from "@/components/ParentHub";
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
import Artifacts from "@/components/Artifacts";
import GalaxySettings, { loadGalaxyInstruction } from "@/components/GalaxySettings";
import MemoryScreen, { loadMemoryText } from "@/components/MemoryScreen";
import { MicButton, ReadAloudButton } from "@/components/VoiceTools";
import { MessageActions } from "@/components/ChatExtras";
import ChatHistory, { saveChat, loadChat, clearChat } from "@/components/ChatHistory";
import Recap, { trackActivity } from "@/components/Recap";
import DailyMission from "@/components/DailyMission";
import Routines from "@/components/Routines";
import StudyMission from "@/components/StudyMission";
import CheckerButton from "@/components/CheckerButton";
import ProTools from "@/components/ProTools";
import SharedGalaxyPanel from "@/components/SharedGalaxyPanel";
import AgentNetworkPanel from "@/components/AgentNetworkPanel";
import InterestsPanel from "@/components/InterestsPanel";
import RealtimeVoicePanel from "@/components/RealtimeVoicePanel";
import SlideshowVideoPanel from "@/components/SlideshowVideoPanel";
import GithubPanel from "@/components/GithubPanel";
import PublicLinkPanel from "@/components/PublicLinkPanel";
import LocalModelPanel from "@/components/LocalModelPanel";
import McqCard, { isMcq } from "@/components/McqCard";
import FlashcardCard, { isFlash } from "@/components/FlashcardCard";
import ScorePanel from "@/components/ScorePanel";
import StreakBadge from "@/components/StreakBadge";
import { canEdit } from "@/lib/sharedGalaxy";
import { interestsPrompt, learnInterestFromText } from "@/lib/interestsControl";
import { LEARNING_PROMPT } from "@/lib/learningMode";
import { STYLES, THINKING_PROMPT } from "@/lib/styles";
import { autoSaveWeakTopic, loadRoutines, isDue, dueRevisions } from "@/lib/automation";
import { isDeepResearch, deepResearchPrompt } from "@/lib/deepResearch";
import { isImageCreate, createImage } from "@/lib/imageCreate";
import { isBlackHole, blackHolePrompt } from "@/lib/blackHolePro";
import { isCoding, isCreatorPro, codingPrompt, creatorProPrompt } from "@/lib/creatorPro";
import { isThinkMode, thinkPrompt } from "@/lib/thinkModePro";
import { isDeepSearchPro, deepSearchPrompt } from "@/lib/deepSearchPro";
import { isNewsBrief, newsBriefPrompt } from "@/lib/newsBriefPro";
import { isVoiceConversation, voiceConversationPrompt, speakText } from "@/lib/voiceConversationPro";
import { isFileAnalysis, fileAnalysisPrompt } from "@/lib/fileAnalysisPro";
import { isLinkSummary, linkSummaryPrompt, extractUrl } from "@/lib/linkSummaryPro";
import { isDataAnalysis, dataAnalysisPrompt } from "@/lib/dataAnalysisPro";
import { isMemorySave, saveMemoryPro, loadMemoryPro } from "@/lib/memoryPro";
import { isReminder, saveReminderPro } from "@/lib/tasksRemindersPro";
import { isCanvasEdit, canvasEditPrompt } from "@/lib/canvasEditPro";
import { isTranslate, translatePrompt } from "@/lib/translatePro";
import { isImageEdit, imageEditPrompt, editImage } from "@/lib/imageEditPro";
import { isPpt, parsePpt, downloadPpt } from "@/lib/makePpt";
import { isEssay, parseEssay, downloadEssayWord, downloadEssayPdf } from "@/lib/makeEssay";
import { isTable, parseTable, downloadTableExcel } from "@/lib/makeTable";
import { isNotes, parseNotes, downloadNotesPdf } from "@/lib/makeNotes";
import { HOMEWORK_PHOTO_PROMPT } from "@/lib/homeworkPhoto";
import { buildDailyMission, missionDoneToday, markMissionDone } from "@/lib/dailyMissionAuto";

const FEATURES = [
  { id: "daily", label: "Daily Mission", icon: "🔥" },
  { id: "panel:scores", label: "My Scores", icon: "🏆" },
  { id: "flashcards", label: "Flashcards", icon: "🃏" },
  { id: "mcq", label: "MCQ Exam", icon: "📝" },
  { id: "voice", label: "Voice Quiz", icon: "🎤" },
  { id: "chapter", label: "Chapter Brain", icon: "📚" },
  { id: "camera", label: "Live Camera", icon: "📷" },
  { id: "screen", label: "Screen Share", icon: "🖥️" },
  { id: "visual", label: "Visual Memory", icon: "👁️" },
  { id: "highlight", label: "Highlight", icon: "✨" },
  { id: "podcast", label: "Podcast", icon: "🎧" },
  { id: "plan", label: "Study Plan", icon: "📅" },
  { id: "oral", label: "Oral Exam", icon: "🗣️" },
  { id: "agent", label: "Agent", icon: "🤖" },
  { id: "tools", label: "Tools", icon: "🛠️" },
  { id: "parent", label: "Parent", icon: "👨‍👩‍👦" },
  { id: "panel:artifacts", label: "Artifacts", icon: "🎨" },
  { id: "panel:memory", label: "Memory", icon: "🧠" },
  { id: "panel:settings", label: "Settings", icon: "⚙️" },
  { id: "panel:routines", label: "Routines", icon: "🔁" },
  { id: "panel:mission", label: "Mission", icon: "🎯" },
  { id: "panel:history", label: "History", icon: "🕘" },
  { id: "panel:recap", label: "Progress", icon: "📈" },
];

const PRO_FEATURES = [
  { id: "content", label: "Content Pipeline", icon: "🧰" },
  { id: "research", label: "Research Brief", icon: "🔍" },
  { id: "news", label: "News Brief", icon: "📰" },
  { id: "idea", label: "Idea Collision", icon: "💥" },
  { id: "business", label: "Business Plan", icon: "💼" },
  { id: "cv", label: "CV / Letter", icon: "📄" },
  { id: "meeting", label: "Meeting Notes", icon: "📝" },
  { id: "code", label: "Code Review", icon: "💻" },
  { id: "routines", label: "Routines", icon: "🔁" },
];

const PANEL_FEATURES = [
  { id: "panel:shared", label: "Shared Galaxy", icon: "👨‍👩‍👦" },
  { id: "panel:agents", label: "Agent Network", icon: "🤖" },
  { id: "panel:interests", label: "Interests", icon: "⭐" },
  { id: "panel:voice", label: "Realtime Voice", icon: "🎙️" },
  { id: "panel:video", label: "Slideshow Video", icon: "🎬" },
  { id: "panel:github", label: "GitHub", icon: "🐙" },
  { id: "panel:links", label: "Drive/Notion", icon: "🔗" },
  { id: "panel:local", label: "Local Model", icon: "💻" },
];

function isNewTopic(text: string) {
  const t = text.trim().toLowerCase();
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length < 3) return false;
  if (t.includes("?") && words.length >= 4) return true;
  return /^(what|why|how|when|where|which|who|explain|teach|tell me|kya|kyun|kyu|kaise|kab|kahan|konsa|samjhao|batao|parhao|sikhao)\b/.test(t)
    || /\b(kya hai|kya he|kya hota|samjhao|explain karo|mission shuru)\b/.test(t);
}

function detectLang(text: string) {
  const t = " " + text.trim().toLowerCase() + " ";
  if (/[\u0600-\u06FF]/.test(text)) return "Urdu script";
  const roman = /\b(kya|kyun|kyu|kaise|kab|kahan|konsa|konsi|hai|he|hain|hota|hoti|mein|main|aur|batao|samjhao|parhao|sikhao|mujhe|mera|meri|aap|tum|yeh|woh|nahi|karna|karo|chahiye|wala|wali|bhi|toh|phir|abhi|aaj|kal|ghar|school)\b/;
  if (roman.test(t)) return "Roman Urdu";
  return "simple English";
}

export default function GalaxyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isTutor = id === "tutor";
  const isBlackHoleGalaxy = id === "blackhole";
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);
  const [loading, setLoading] = useState(false);
  const [student] = useState(() => isTutor ? (typeof window !== "undefined" ? localStorage.getItem("aether_student_name") || "Student" : "Student") : "Nasir Khan");
  const [studentClass] = useState(() => isTutor ? (typeof window !== "undefined" ? localStorage.getItem("aether_student_class") || "Class 7" : "Class 7") : "Adult Pro");
  const [topic] = useState("");
  const [parentTopic, setParentTopic] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [learning, setLearning] = useState(() => typeof window !== "undefined" && localStorage.getItem("aether_learning") === "1");
  const [panel, setPanel] = useState<string | null>(null);
  const [style] = useState("Simple");
  const [thinking] = useState(false);
  const [incognito] = useState(false);
  const [missionTick, setMissionTick] = useState(0);
  const autoSentRef = useRef(false);
  const stageRef = useRef(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const p: any = { student, studentClass, topic, learning };
  const routinesDue = !isTutor && typeof window !== "undefined" && loadRoutines("pro").some(isDue);
  const missionDue = isTutor && typeof window !== "undefined" && dueRevisions().length > 0;

  useEffect(() => {
    const saved = loadChat(id);
    if (saved.length) setMessages(saved);
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("invite")) setPanel("shared");
      if (isTutor && q.get("parent") === "1") {
        setParentTopic(q.get("topic") || "");
        setActiveFeature("parent");
      }
    } catch {}
  }, [id, isTutor]);

  useEffect(() => {
    if (!incognito) saveChat(id, messages);
  }, [messages, id, incognito]);

  useEffect(() => {
    const t = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    }, 80);
    return () => clearTimeout(t);
  }, [messages, loading]);

  const compressImage = (dataUrl: string, cb: (out: string) => void) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const max = 1024;
      let w = img.width, h = img.height;
      if (w > max) { h = (h * max) / w; w = max; }
      if (h > max) { w = (w * max) / h; h = max; }
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = dataUrl;
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => compressImage(reader.result as string, (out) => setAttachedImage(out));
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const handleCapture = (image: string) => {
    compressImage(image, (out) => {
      setAttachedImage(out);
      setShowCamera(false);
      setActiveFeature(null);
      setMessages((prev) => [...prev, "Photo captured and attached. Now write your question and press Send, or just press Send."]);
    });
  };

  const send = async (overrideText?: string, overrideImage?: string | null) => {
    if (!canEdit(id)) {
      setMessages((prev) => [...prev, "Aether: Parent view is read-only. Student can chat from student invite."]);
      return;
    }
    const textToSend = overrideText !== undefined ? overrideText : msg;
    const imageToSend = overrideImage !== undefined ? overrideImage : attachedImage;
    if ((!textToSend.trim() && !imageToSend) || loading) return;
    const rawMsg = textToSend.trim() || "Photo bheji hai, ye sawal samjhao";
    if (!isTutor && !isBlackHoleGalaxy && !imageToSend && isBlackHole(rawMsg)) {
      try { localStorage.setItem("aether_pending_blackhole", rawMsg); } catch {}
      router.push("/galaxy/blackhole");
      return;
    }
    if (!incognito) learnInterestFromText(rawMsg);
    if (isTutor && (imageToSend || isNewTopic(rawMsg))) stageRef.current = 0;
    setMessages((prev) => [...prev, "You: " + rawMsg]);
    setMsg("");
    setAttachedImage(null);
    setLoading(true);
    if (!incognito) trackActivity();
    try {
      if (!isTutor && !isBlackHoleGalaxy && !imageToSend && isMemorySave(rawMsg)) {
        saveMemoryPro(rawMsg);
        setMessages((prev) => [...prev, "Memory Pro: Saved."]);
        setLoading(false);
        return;
      }
      if (!isTutor && !isBlackHoleGalaxy && !imageToSend && isReminder(rawMsg)) {
        saveReminderPro(rawMsg);
        setMessages((prev) => [...prev, "Tasks Pro: Saved."]);
        setLoading(false);
        return;
      }
      if (!isBlackHoleGalaxy && imageToSend && isImageEdit(rawMsg)) {
        const result = await editImage(rawMsg, imageToSend);
        setMessages((prev) => [...prev, result.startsWith("/") ? "Image: " + result : "Aether: " + result]);
        setLoading(false);
        return;
      }
      if (!isBlackHoleGalaxy && !imageToSend && isImageCreate(rawMsg)) {
        const result = await createImage(rawMsg);
        setMessages((prev) => [...prev, "Image: " + result]);
        setLoading(false);
        return;
      }
      let mode = "chat";
      let userMsg = rawMsg;
      let label = "Aether: ";
      if (!isTutor && !imageToSend) {
        if (isBlackHoleGalaxy) { mode = "black-hole"; userMsg = blackHolePrompt(rawMsg); label = "Black Hole:\n"; }
        else if (isImageEdit(rawMsg)) { mode = "pro-image-edit"; userMsg = imageEditPrompt(rawMsg); label = "Image Edit Pro:\n"; }
        else if (isDataAnalysis(rawMsg)) { mode = "pro-data"; userMsg = dataAnalysisPrompt(rawMsg, rawMsg); label = "Data Analysis:\n"; }
        else if (isFileAnalysis(rawMsg)) { mode = "pro-file"; userMsg = fileAnalysisPrompt(rawMsg, rawMsg); label = "File Analysis:\n"; }
        else if (isLinkSummary(rawMsg)) { mode = "pro-link"; userMsg = linkSummaryPrompt(extractUrl(rawMsg), rawMsg); label = "Link Summary:\n"; }
        else if (isTranslate(rawMsg)) { mode = "pro-translate"; userMsg = translatePrompt(rawMsg); label = "Translate Pro:\n"; }
        else if (isNewsBrief(rawMsg)) { mode = "pro-news"; userMsg = newsBriefPrompt(rawMsg); label = "News Brief:\n"; }
        else if (isDeepSearchPro(rawMsg)) { mode = "pro-deep-search"; userMsg = deepSearchPrompt(rawMsg); label = "DeepSearch Pro:\n"; }
        else if (isThinkMode(rawMsg)) { mode = "pro-think"; userMsg = thinkPrompt(rawMsg); label = "Think Mode:\n"; }
        else if (isCanvasEdit(rawMsg)) { mode = "pro-canvas"; userMsg = canvasEditPrompt(rawMsg, rawMsg); label = "Canvas Edit:\n"; }
        else if (isVoiceConversation(rawMsg)) { mode = "pro-voice"; userMsg = voiceConversationPrompt(rawMsg); label = "Voice Conversation:\n"; }
        else if (isBlackHole(rawMsg)) { mode = "black-hole"; userMsg = blackHolePrompt(rawMsg); label = "Black Hole:\n"; }
        else if (isCoding(rawMsg)) { mode = "coding"; userMsg = codingPrompt(rawMsg); label = "Coding Pro:\n"; }
        else if (isCreatorPro(rawMsg)) { mode = "creator-pro"; userMsg = creatorProPrompt(rawMsg); label = "Creator Pro:\n"; }
        else if (isDeepResearch(rawMsg)) { mode = "deep-research"; userMsg = deepResearchPrompt(rawMsg); label = "Deep Research:\n"; }
      }
      const isPro = mode.startsWith("pro-") || ["black-hole", "coding", "creator-pro", "deep-research"].includes(mode);
      const isMake = /\b(ppt|presentation|slides|image|picture|drawing|essay|mazmoon|kahani|story|poem|letter|application|table|timetable|notes|summary|flashcards|cards|mcq|test|quiz)\b/i.test(rawMsg);
      const stage = stageRef.current;
      const lang = detectLang(rawMsg);
      const langRule = `LANGUAGE: Reply ONLY in ${lang}. Every word. Ignore language of old chat and memory.`;
      const learningStage = !isTutor || !learning || isMake ? "" : stage >= 3
        ? `MANDATORY CONCLUSION NOW. You have already asked 3 guiding questions on THIS topic. Do NOT ask any question in this reply. Praise the student, give the final definition of the original concept from history, connect it to the student's examples, end with one recap line. No question mark anywhere. ${langRule}`
        : `LEARNING STAGE: This is guiding reply ${stage + 1} of 3 on THIS topic. Ask exactly one guiding question, do not give final definition yet. ${langRule}`;
      const extra = incognito
        ? [STYLES[style], thinking ? THINKING_PROMPT : ""].filter(Boolean).join("\n")
        : [loadGalaxyInstruction(id), interestsPrompt(), isTutor ? loadMemoryText() : "", isTutor && learning ? LEARNING_PROMPT : "", isTutor && imageToSend ? HOMEWORK_PHOTO_PROMPT : "", STYLES[style], thinking ? THINKING_PROMPT : ""].filter(Boolean).join("\n");
      const instruction = isPro
        ? "You are Aether Pro for adults. User is Nasir Khan, founder and teacher. Never call user Student. Never mention Class 7. No kid tone. Follow the Pro prompt in message exactly. Do not add Sources unless Pro prompt asks for Sources."
        : extra || undefined;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, prompt: userMsg, rawMessage: rawMsg, galaxyId: id, student, studentClass, mode, proMode: isPro, instruction, stage: imageToSend ? "" : learningStage, memory: isTutor ? undefined : loadMemoryPro(), image: imageToSend || undefined, history: messages.slice(-8).map((m: string) => ({ role: m.startsWith("You:") ? "user" : "assistant", text: m.replace(/^(You|Aether):\s*/, "") })) }),
      });
      const data = await res.json();
      const reply = data.text || data.reply || data.answer || data.error || "No reply.";
      setMessages((prev) => [...prev, label + reply]);
      if (isTutor && learning && !isMake) stageRef.current = stage + 1;
      if (isTutor && !incognito) autoSaveWeakTopic(rawMsg + " " + reply);
      if (!isTutor && isVoiceConversation(rawMsg)) speakText(reply);
      try { localStorage.removeItem(`aether_pending_image_${id}`); } catch {}
    } catch {
      setMessages((prev) => [...prev, "AI API not connected yet."]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (autoSentRef.current) return;
    try {
      const pendingText = localStorage.getItem(`aether_pending_${id}`);
      const pendingImage = localStorage.getItem(`aether_pending_image_${id}`);
      if (pendingText || pendingImage) {
        autoSentRef.current = true;
        localStorage.removeItem(`aether_pending_${id}`);
        localStorage.removeItem(`aether_pending_image_${id}`);
        send(pendingText || "", pendingImage || null);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const deleteGalaxy = () => {
    if (isBlackHoleGalaxy || isTutor) return;
    if (!confirm("Delete this Galaxy?")) return;
    try {
      const saved = JSON.parse(localStorage.getItem("galaxies") || "[]");
      const filtered = Array.isArray(saved) ? saved.filter((g: any) => g.id !== id && g.name !== id) : [];
      localStorage.setItem("galaxies", JSON.stringify(filtered));
    } catch {}
    router.push("/");
  };

  const openFeature = (fid: string) => {
    setShowMenu(false);
    if (fid.startsWith("panel:")) {
      setActiveFeature(null);
      setPanel(fid.replace("panel:", ""));
      return;
    }
    setPanel(null);
    setActiveFeature(fid);
  };
  const lastAnswer = [...messages].reverse().find((m) => !m.startsWith("You:") && !m.startsWith("Image:"))?.replace(/^[^:\n]{2,30}:\s*/, "") || "";
  const menuFeatures = isTutor ? FEATURES : [...PRO_FEATURES, ...PANEL_FEATURES];

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4 pb-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-sm text-white/50">Back</Link>
          {isTutor && <StreakBadge />}
          {isTutor && <button onClick={() => { const v = !learning; setLearning(v); try { localStorage.setItem("aether_learning", v ? "1" : "0"); } catch {} }} className={learning ? "ml-auto text-[11px] bg-emerald-600 px-3 py-1 rounded-full" : "ml-auto text-[11px] bg-white/10 px-3 py-1 rounded-full"}>Learning {learning ? "ON" : "OFF"}</button>}
          <button onClick={() => { if (confirm("Start new chat? Old chat will be cleared.")) { setMessages([]); clearChat(id); stageRef.current = 0; } }} className={(isTutor ? "" : "ml-auto ") + "text-[11px] bg-white/10 px-2 py-1 rounded-full"}>New Chat</button>
          {!isTutor && !isBlackHoleGalaxy && <button onClick={deleteGalaxy} className="text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full">Delete Galaxy</button>}
        </div>
        <h1 className="text-xl font-bold mt-2">{isBlackHoleGalaxy ? "🕳️ Black Hole - Truth Mode" : `Galaxy: ${id}`}</h1>
        <p className="text-xs text-white/60">{isBlackHoleGalaxy ? "Every answer: claims, confidence, counter-view, unknown, next step." : `${student} | ${studentClass}`}</p>

        {isTutor && missionTick >= 0 && !missionDoneToday() && (
          <div className="mt-4 bg-violet-600/25 border border-violet-400/30 rounded-2xl p-4">
            <p className="font-medium">{buildDailyMission().title}</p>
            <p className="text-sm text-white/70 mt-1">{buildDailyMission().line}</p>
            <button onClick={() => { markMissionDone(); setMissionTick(missionTick + 1); send(buildDailyMission().prompt); }}
              className="mt-3 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Mission Shuru Karo</button>
          </div>
        )}

        <div className="space-y-2 min-h-[200px] mt-4">
          {messages.length === 0 && <p className="text-white/40 text-sm">{isBlackHoleGalaxy ? "Paste any claim, headline or decision. Black Hole will pressure it for truth." : "No messages yet. Ask anything, or say: Make PPT, Write essay, MCQ test do."}</p>}
          {messages.map((m, i) => (
            <div key={i} className={m.startsWith("You:") ? "bg-violet-600 p-3 rounded-2xl rounded-br-md text-sm whitespace-pre-wrap ml-10" : "bg-white/10 p-3 rounded-2xl rounded-bl-md text-sm whitespace-pre-wrap mr-4"}>
              {m.startsWith("Image: ") ? (
                <div>
                  <img src={m.replace("Image: ", "").trim()} alt="Created" className="w-full rounded-xl" />
                  <a href={m.replace("Image: ", "").trim()} download="aether-image.png" className="inline-block mt-2 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Download Image</a>
                </div>
              ) : isPpt(m) ? (
                <div>
                  <p className="font-medium">{parsePpt(m).title}</p>
                  <p className="text-white/50 text-xs mt-1">{parsePpt(m).slides.length} slides tayyar hain</p>
                  <div className="mt-2 space-y-1">
                    {parsePpt(m).slides.map((s, si) => (
                      <p key={si} className="text-xs text-white/70">{si + 1}. {s.title}</p>
                    ))}
                  </div>
                  <button onClick={() => downloadPpt(m)} className="mt-3 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Download PPT</button>
                </div>
              ) : isEssay(m) ? (
                <div>
                  <p className="font-medium text-base text-center">{parseEssay(m).title}</p>
                  <p className="text-white/50 text-xs mt-1 text-center">{parseEssay(m).words} words</p>
                  {parseEssay(m).paras.map((p, pi) => (
                    <p key={pi} className="mt-3 text-white/90 leading-relaxed">{p}</p>
                  ))}
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => downloadEssayWord(m)} className="bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Download Word</button>
                    <button onClick={() => downloadEssayPdf(m)} className="bg-white/15 text-xs font-medium px-4 py-2 rounded-full">Download PDF</button>
                  </div>
                </div>
              ) : isTable(m) ? (
                <div>
                  <p className="font-medium">{parseTable(m).title}</p>
                  <div className="overflow-x-auto mt-2">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr>
                          {parseTable(m).header.map((h, hi) => (
                            <th key={hi} className="bg-violet-600/40 text-left px-3 py-2 border border-white/10">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {parseTable(m).rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((c, ci) => (
                              <td key={ci} className="px-3 py-2 border border-white/10 text-white/85">{c}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button onClick={() => downloadTableExcel(m)} className="mt-3 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Download Excel</button>
                </div>
              ) : isMcq(m) ? (
                <McqCard text={m} onPractice={(t) => send(t)} />
              ) : isFlash(m) ? (
                <FlashcardCard text={m} />
              ) : isNotes(m) ? (
                <div>
                  <p className="font-medium text-base">{parseNotes(m).title}</p>
                  {parseNotes(m).lines.map((l, li) => l.heading ? (
                    <p key={li} className="mt-4 font-medium text-violet-300">{l.text}</p>
                  ) : (
                    <p key={li} className="mt-1 text-white/85">• {l.text}</p>
                  ))}
                  <button onClick={() => downloadNotesPdf(m)} className="mt-4 bg-white text-black text-xs font-medium px-4 py-2 rounded-full">Download Notes PDF</button>
                </div>
              ) : m.replace(/\*\*/g, "").replace(/^(You|Aether):\s*/, "")}
              {(m.startsWith("Aether:") || m.startsWith("Black Hole:")) && !isPpt(m) && !isEssay(m) && !isTable(m) && !isMcq(m) && !isFlash(m) && !isNotes(m) && (
                <div className="flex gap-2 mt-2 items-center flex-wrap">
                  <ReadAloudButton text={m} />
                  <MessageActions text={m} />
                  <CheckerButton text={m} />
                </div>
              )}
            </div>
          ))}
          {loading && <div className="bg-white/5 p-3 rounded-2xl text-sm text-white/50 mr-4">Thinking...</div>}
        </div>
        <div ref={bottomRef} />

        {panel && (
          <div className="mt-3">
            {panel === "shared" && <SharedGalaxyPanel galaxyId={id} />}
            {panel === "agents" && <AgentNetworkPanel student={student} />}
            {panel === "interests" && <InterestsPanel />}
            {panel === "voice" && <RealtimeVoicePanel lastAnswer={lastAnswer} onSend={(t) => send(t)} />}
            {panel === "video" && <SlideshowVideoPanel lastAnswer={lastAnswer} />}
            {panel === "github" && <GithubPanel onSend={(t) => { setPanel(null); send(t); }} />}
            {panel === "links" && <PublicLinkPanel onSend={(t) => { setPanel(null); send(t); }} />}
            {panel === "local" && <LocalModelPanel />}
            {isTutor && panel === "scores" && <ScorePanel onPractice={(t) => { setPanel(null); send(t); }} />}
            {isTutor && panel === "artifacts" && <Artifacts galaxyId={id} student={student} studentClass={studentClass} lastAnswer={lastAnswer} />}
            {isTutor && panel === "memory" && <MemoryScreen />}
            {isTutor && panel === "settings" && <GalaxySettings galaxyId={id} />}
            {isTutor && panel === "routines" && <Routines mode="tutor" onPick={(t: string) => { setPanel(null); send(t); }} />}
            {isTutor && panel === "mission" && <StudyMission galaxyId={id} student={student} studentClass={studentClass} />}
            {isTutor && panel === "history" && <ChatHistory onLoad={(m: string[]) => setMessages(m)} />}
            {isTutor && panel === "recap" && <Recap />}
            <button onClick={() => setPanel(null)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full mt-2">Close</button>
          </div>
        )}

        {showCamera && (
          <div className="mt-4">
            <button onClick={() => setShowCamera(false)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full mb-2">Close Camera</button>
            <LiveCamera {...p} onCapture={handleCapture} />
          </div>
        )}
        {attachedImage && (
          <div className="mt-4 relative w-28 h-28">
            <img src={attachedImage} alt="Attached" className="w-28 h-28 object-cover rounded-xl border border-white/20" />
            <button onClick={() => { setAttachedImage(null); try { localStorage.removeItem(`aether_pending_image_${id}`); } catch {} }} className="absolute -top-2 -right-2 bg-red-600 w-6 h-6 rounded-full text-xs">X</button>
          </div>
        )}

        <div className="mt-4">
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={isBlackHoleGalaxy ? "Paste a claim to pressure for truth..." : "Ask anything... Write your full question here."} rows={4} className="w-full bg-white/10 rounded-2xl px-4 py-3 text-sm outline-none resize-y min-h-[104px] max-h-[220px] leading-relaxed" />
          <div className="flex gap-2 mt-2 items-center">
            <button onClick={() => setShowMenu(!showMenu)} className="relative bg-violet-600 w-11 h-11 rounded-full text-xl shrink-0" title="Tools">
              {showMenu ? "X" : "+"}
              {(routinesDue || missionDue) && !showMenu && <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#080b12]" />}
            </button>
            <label htmlFor="galaxy-file" className="bg-white/10 w-11 h-11 rounded-full text-lg shrink-0 flex items-center justify-center cursor-pointer" title="Attach Photo">📎</label>
            <input id="galaxy-file" type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            <button onClick={() => setShowCamera(!showCamera)} className="bg-white/10 w-11 h-11 rounded-full text-lg shrink-0" title="Camera">📷</button>
            <MicButton onText={(t: string) => setMsg(t)} />
            <button onClick={() => send()} disabled={loading || (!msg.trim() && !attachedImage)} className="ml-auto bg-white text-black px-6 py-3 rounded-full text-sm font-bold disabled:opacity-50 shrink-0">{loading ? "..." : "Send"}</button>
          </div>
        </div>

        {isTutor && activeFeature && (
          <div className="mt-4">
            <button onClick={() => setActiveFeature(null)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full mb-2">Close Feature</button>
            {activeFeature === "daily" && <DailyMission onPick={(t: string) => { setActiveFeature(null); send(t); }} />}
            {activeFeature === "flashcards" && <Flashcards {...p} />}
            {activeFeature === "mcq" && <MCQExam {...p} />}
            {activeFeature === "voice" && <VoiceQuiz {...p} />}
            {activeFeature === "chapter" && <ChapterBrain {...p} />}
            {activeFeature === "camera" && <LiveCamera {...p} onCapture={handleCapture} />}
            {activeFeature === "screen" && <ScreenShare {...p} />}
            {activeFeature === "visual" && <VisualMemory {...p} />}
            {activeFeature === "highlight" && <HighlightCam {...p} />}
            {activeFeature === "podcast" && <Podcast {...p} />}
            {activeFeature === "plan" && <StudyPlan {...p} />}
            {activeFeature === "oral" && <OralMockExam {...p} />}
            {activeFeature === "agent" && <ProactiveAgent {...p} />}
            {activeFeature === "tools" && <ToolsWidget {...p} />}
            {activeFeature === "parent" && <ParentHub {...p} initialTopic={parentTopic} />}
          </div>
        )}

        {!isTutor && activeFeature && (
          <div className="mt-4">
            <button onClick={() => setActiveFeature(null)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full mb-2">Close Feature</button>
            {activeFeature === "routines"
              ? <Routines mode="pro" onPick={(t: string) => { setActiveFeature(null); send(t); }} />
              : <ProTools key={activeFeature} galaxyId={id} initialTool={activeFeature} />}
          </div>
        )}

        {isTutor && teach && (
          <TeachMode steps={[
            { id: "ask-box", title: "Ask Anything", text: "Type your question here", speak: "Type your question here" },
            { id: "mic-btn", title: "Speak", text: "Tap mic to speak", speak: "Tap mic to speak" },
          ]} onDone={() => setTeach(false)} />
        )}
      </div>

      {showMenu && (
        <div className="fixed inset-0 bg-black/60 z-30" onClick={() => setShowMenu(false)}>
          <div className="absolute bottom-40 left-4 w-[240px] bg-[#1a1d28] border border-white/15 rounded-2xl p-2 max-h-[70vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs text-white/50 px-2 py-1">{isTutor ? "Tools" : "Pro Tools"}</p>
            {menuFeatures.map((f) => (
              <button key={f.id} onClick={() => openFeature(f.id)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 text-left text-sm">
                <span>{f.icon}</span><span>{f.label}{(f.id === "routines" && routinesDue) || (f.id === "daily" && missionDue) ? " 🔴" : ""}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
