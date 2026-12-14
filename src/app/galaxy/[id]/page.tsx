"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import { detectFormat, makePPT, makeCSV, makeExcel, makePDF, makeDocx, makeChart } from "@/lib/generators";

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
  const [studentClass, setStudentClass] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_class") || "Class 7" : "Class 7");
  const [homework, setHomework] = useState<{ id: string; task: string; done: boolean; score?: string }[]>([]);
  const [showParentSetup, setShowParentSetup] = useState(false);
  const [showControls, setShowControls] = useState(false);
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
  // ADVANCE PARENT: Weekly + Instant Alert
  const [weeklyReady, setWeeklyReady] = useState(false);
  const [pendingAlert, setPendingAlert] = useState(false);
  const [studyMinutes, setStudyMinutes] = useState(0);

  const recogRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handsFreeRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioQueue = useRef<string[]>([]);
  const isPlayingQueue = useRef(false);
  const tutorLangRef = useRef<"ur-PK" | "en-US">("en-US");
  const speakTokenRef = useRef(0);

  const galaxy = galaxies.find(g => g.id === id);
  const msgs = messages.filter(m => m.galaxyId === id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const visibleMsgs = showAll ? msgs : msgs.slice(-10);

  useEffect(() => {
    hydrate();
    const pending = localStorage.getItem(`aether_pending_${id}`);
    if (pending) {
      localStorage.removeItem(`aether_pending_${id}`);
      setTimeout(async () => { await sendMessage(id, pending, "chat"); }, 600);
    }
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem("aether_last_study_date");
    const lastTopics = localStorage.getItem("aether_last_topics");
    if (lastDate && lastDate !== today && lastTopics) setRevision(lastTopics);
    localStorage.setItem("aether_last_study_date", today);
    return () => { try { audioRef.current?.pause(); window.speechSynthesis?.cancel(); } catch {} };
  }, []);

  // ADVANCE: Daily 8PM + Weekly Sunday 8PM + 6PM Pending Alert
  useEffect(() => {
    const check = () => {
      const now = new Date();
      const todayKey = now.toDateString();
      const sent = localStorage.getItem("aether_report_sent_" + todayKey);
      const weeklySent = localStorage.getItem("aether_weekly_sent_" + todayKey);
      const alertSent = localStorage.getItem("aether_alert_sent_" + todayKey);
      const pendingCount = homework.filter(h => !h.done).length;
      // Daily 8PM
      if (now.getHours() >= 20 && !sent && (homework.length > 0 || msgs.length > 0)) setReportReady(true);
      // Weekly Sunday 8PM
      if (now.getDay() === 0 && now.getHours() >= 20 && !weeklySent && msgs.length > 0) setWeeklyReady(true);
      // Instant Alert 6PM - No homework started / 2+ pending
      if (now.getHours() >= 18 && now.getHours() < 20 && !alertSent && pendingCount >= 2) setPendingAlert(true);
      if (now.getHours() >= 18 && now.getHours() < 20 && !alertSent && homework.length > 0 && homework.every(h => !h.done) && msgs.length < 2) setPendingAlert(true);
    };
    check();
    const iv = setInterval(check, 60000);
    return () => clearInterval(iv);
  }, [homework.length, msgs.length]);

  useEffect(() => {
    if (homework.length > 0 && homework.every(h => h.done) && !quizSent) setQuizReady(true);
  }, [homework, quizSent]);

  useEffect(() => {
    const topics = msgs.filter(m => m.role === "user").slice(-3).map(m => m.text).join(" | ");
    if (topics) localStorage.setItem("aether_last_topics", topics);
    // Approx study time: 1 msg = 2 min
    setStudyMinutes(msgs.filter(m => m.role === "user").length * 2);
  }, [msgs.length]);

  useEffect(() => {
    setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 150);
  }, [msgs.length, hydrated, showAll]);

  const detectLanguage = (input: string): "en-US" | "ur-PK" => {
    if (/[\u0600-\u06FF]/.test(input)) return "ur-PK";
    const t = input.toLowerCase();
    const romanUrdu = ["kya", "kaise", "kyun", "kab", "kahan", "kis", "mera", "meri", "tumhara", "samjhao", "batao", "karo", "hai", "hain", "nahi", "acha", "zaroor", "kitab", "parhna", "likhna", "kaisa"];
    if (romanUrdu.some(w => t.split(/\s+/).includes(w))) return "ur-PK";
    return "en-US";
  };

  const cleanForSpeech = (txt: string) => {
    return txt.replace(/\*\*/g, "").replace(/##+/g, "").replace(/#{1,6}\s/g, "").replace(/[`*_~]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/\n+/g, ". ").replace(/\s+/g, " ").replace(/([.!?])\s+/g, "$1 ... ").trim().slice(0, 1500);
  };

  const stopAllSpeech = () => {
    speakTokenRef.current += 1;
    try { audioRef.current?.pause(); audioRef.current!.src = ""; } catch {}
    try { window.speechSynthesis.cancel(); } catch {}
    audioQueue.current = [];
    isPlayingQueue.current = false;
    setSpeaking(false);
  };

  const playQueue = async (token: number, lang: "ur-PK" | "en-US") => {
    if (isPlayingQueue.current) return;
    isPlayingQueue.current = true;
    setSpeaking(true);
    while (audioQueue.current.length > 0) {
      if (token !== speakTokenRef.current) break;
      const chunk = audioQueue.current.shift()!;
      try {
        await new Promise<void>((resolve) => {
          if (!audioRef.current) audioRef.current = new Audio();
          audioRef.current.src = `/api/speak-free?text=${encodeURIComponent(chunk)}&lang=${lang === "ur-PK" ? "ur" : "en"}`;
          audioRef.current.onended = () => resolve();
          audioRef.current.onerror = () => resolve();
          audioRef.current.play().catch(() => resolve());
        });
      } catch {}
    }
    if (token !== speakTokenRef.current) { isPlayingQueue.current = false; return; }
    isPlayingQueue.current = false;
    setSpeaking(false);
    if (handsFreeRef.current) setTimeout(() => toggleVoice(), 400);
  };

  const speakInTutorLang = async (txt: string, langOverride?: "ur-PK" | "en-US") => {
    stopAllSpeech();
    const lang = langOverride || tutorLangRef.current;
    const clean = cleanForSpeech(txt);
    if (!clean) return;
    const token = speakTokenRef.current;
    const chunks = clean.match(/[^.!?]+[.!?]+/g) || [clean];
    const finalChunks: string[] = [];
    let current = "";
    for (const c of chunks) {
      if ((current + c).length > 180) { if (current) finalChunks.push(current.trim()); current = c; }
      else current += c;
    }
    if (current) finalChunks.push(current.trim());
    audioQueue.current = finalChunks.slice(0, 8);
    await playQueue(token, lang);
  };

  const handleCreator = async (userText: string, aiText: string) => {
    const format = detectFormat(userText);
    if (!format) return;
    const title = userText.slice(0, 40) || "Aether";
    try {
      if (format === "image") {
        setGeneratingImage(true);
        setCreatorStatus("Generating image...");
        let prompt = userText.replace(/make image of|make photo of|make picture of|make image|make photo|image of|photo of|picture of|draw/gi, "").trim();
        if (!prompt) prompt = "cute cat in a garden";
        prompt = `${prompt}, cute, colorful, clear illustration, no text, no words, no letters`;
        const res = await fetch("/api/image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          setGeneratedImage(url);
          setCreatorStatus("Image ready. Tap to download.");
          setLastFile({ format: "image", title });
        } else {
          setCreatorStatus("Image failed. Try again.");
        }
        setGeneratingImage(false);
        return;
      }
      setCreatorStatus(`Creating ${format.toUpperCase()} file...`);
      if (format === "ppt") await makePPT(title, aiText);
      if (format === "xlsx") makeExcel(title, aiText);
      if (format === "csv") makeCSV(title, aiText);
      if (format === "pdf") makePDF(title, aiText);
      if (format === "docx") await makeDocx(title, aiText);
      if (format === "chart") makeChart(title, aiText);
      if (format === "essay") await makeDocx(title, aiText);
      setCreatorStatus(`${format.toUpperCase()} downloaded - Check Downloads folder.`);
      setLastFile({ format, title });
    } catch {
      setCreatorStatus("File creation failed. Try again.");
    }
  };

  const send = async (overrideText?: string) => {
    const raw = overrideText ?? text;
    if (!raw.trim() || sending) return;
    const t = raw; if (!overrideText) setText(""); setSending(true);
    stopAllSpeech();
    const detectedLang = detectLanguage(t);
    tutorLangRef.current = detectedLang;
    setTutorLang(detectedLang);
    setCreatorStatus(null);
    const aiText = await sendMessage(id, t, blackHoleMode ? "blackhole" : "chat");
    setSending(false);
    if (aiText) {
      if (!blackHoleMode) handleCreator(t, aiText);
      if (autoSpeak && !blackHoleMode) speakInTutorLang(aiText.slice(0, 1500), detectedLang);
    }
  };

  const toggleBlackHole = () => {
    setBlackHoleMode(!blackHoleMode);
    setCreatorStatus(null);
    setLastFile(null);
    setGeneratedImage(null);
    setGeneratingImage(false);
    stopAllSpeech();
  };

  const handleDeleteThisGalaxy = () => {
    if (!galaxy) return;
    if (galaxy.id === "tutor") { alert("Tutor galaxy cannot be deleted - It is for Nishaal."); return; }
    if (confirm(`Delete galaxy "${galaxy.name}"?\n\nAll its messages will be deleted. This cannot be undone.`)) {
      stopAllSpeech();
      deleteGalaxy(galaxy.id);
      router.push("/");
    }
  };

  const saveParentSettings = () => {
    localStorage.setItem("aether_parent_number", parentNumber);
    localStorage.setItem("aether_student_name", studentName);
    localStorage.setItem("aether_student_class", studentClass);
    setShowParentSetup(false);
    alert("Parent WhatsApp saved!");
  };

  const addHomeworkFromDiary = (diaryText: string) => {
    const lines = diaryText.split("\n").filter(l => l.trim().length > 3).slice(0, 6);
    const tasks = lines.map((t, i) => ({ id: `${Date.now()}-${i}`, task: t.trim(), done: false }));
    if (tasks.length) setHomework(tasks);
  };

  // ADVANCE 1: Structured Daily Report - 10 sec read
  const generateReport = () => {
    const done = homework.filter(h => h.done);
    const pending = homework.filter(h => !h.done);
    const today = new Date().toLocaleDateString("en-PK", { day: "numeric", month: "short" });
    const todayChats = msgs.filter(m => m.role === "user").slice(-5).map(m => m.text.slice(0, 60));
    const aiReplies = msgs.filter(m => m.role === "assistant").length;
    // Weak topic: most asked topic = first user message topic
    const weakTopic = todayChats.length ? todayChats[0] : "General Study";
    let report = `📚 ${studentName} - ${studentClass} - ${today}\n`;
    report += `━━━━━━━━━━━━━━━\n`;
    report += `✅ Done: ${done.length}/${homework.length}\n`;
    if (done.length) done.forEach(h => report += `  • ${h.task}${h.score ? ` (${h.score})` : ""}\n`);
    report += `❌ Pending: ${pending.length}\n`;
    if (pending.length) pending.forEach(h => report += `  • ${h.task}\n`);
    report += `⭐ Best Today: ${done.length ? done[0].task : "Started study"}\n`;
    report += `⚠️ Needs Help: ${weakTopic}\n`;
    report += `⏱️ Study Time: ~${studyMinutes} min | 💬 Aether Answers: ${aiReplies}\n`;
    report += `🎯 Tomorrow: ${pending.length ? `Finish: ${pending[0].task}` : "New diary + Revision"}\n`;
    report += `━━━━━━━━━━━━━━━\n`;
    report += `Sent via AetherPulse Tutor - Dedicated to Nishaal`;
    return report;
  };

  // ADVANCE 2: Weekly Report - Sunday
  const generateWeeklyReport = () => {
    const done = homework.filter(h => h.done).length;
    const total = homework.length;
    const weekChats = msgs.filter(m => m.role === "user").slice(-10).map(m => m.text.slice(0, 50));
    let report = `📊 WEEKLY REPORT - ${studentName} - ${studentClass}\n`;
    report += `━━━━━━━━━━━━━━━\n`;
    report += `📚 This Week: ${total} tasks, ✅ ${done} done\n`;
    report += `📈 Completion: ${total ? Math.round((done / total) * 100) : 0}%\n`;
    report += `⏱️ Study Time: ~${studyMinutes} min today\n`;
    report += `⭐ Best Topic: ${weekChats[0] || "General"}\n`;
    report += `⚠️ Weak Topic: ${weekChats.length > 1 ? weekChats[1] : "None - Good progress"}\n`;
    report += `🎯 Next Week Focus: ${homework.filter(h => !h.done)[0]?.task || "New topics + Revision"}\n`;
    report += `🏆 Streak: Keep going!\n`;
    report += `━━━━━━━━━━━━━━━\n`;
    report += `Sent via AetherPulse Tutor`;
    return report;
  };

  // ADVANCE 3: Instant Alert - 6PM Pending
  const generateAlertReport = () => {
    const pending = homework.filter(h => !h.done);
    let report = `⚠️ ALERT - ${studentName} - ${studentClass}\n`;
    report += `Homework not finished yet - ${pending.length} pending at 6 PM\n`;
    pending.forEach(h => report += `• ${h.task}\n`);
    report += `\nPlease check - Aether is ready to help finish it.`;
    return report;
  };

  const openWhatsApp = (reportText: string, key: string) => {
    if (!parentNumber.trim()) { setShowParentSetup(true); alert("Please add the parent WhatsApp number first."); return; }
    let num = parentNumber.replace(/[^0-9]/g, "");
    if (num.startsWith("0")) num = "92" + num.slice(1);
    localStorage.setItem(key, "1");
    setReportReady(false); setWeeklyReady(false); setPendingAlert(false);
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(reportText)}`, "_blank");
  };

  const sendReportToParent = () => openWhatsApp(generateReport(), "aether_report_sent_" + new Date().toDateString());
  const sendWeeklyToParent = () => openWhatsApp(generateWeeklyReport(), "aether_weekly_sent_" + new Date().toDateString());
  const sendAlertToParent = () => openWhatsApp(generateAlertReport(), "aether_alert_sent_" + new Date().toDateString());

  const startAutoQuiz = async () => {
    setQuizReady(false); setQuizSent(true);
    const topics = homework.map(h => h.task).join(", ");
    await send(`Make a short 5-question quiz from these topics: ${topics}. Give 1 question at a time, easy words, with answers at the end.`);
  };

  const startRevision = async () => {
    const t = revision; setRevision(null);
    if (t) await send(`Revise yesterday topics with 3 quick questions: ${t}. Ask one by one.`);
  };

  const handleFile = async (f: File) => {
    setAttached(f.name);
    setReadingFile(true);
    try {
      const name = f.name.toLowerCase();
      if (f.type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv") || name.endsWith(".json")) {
        const txt = await f.text();
        const cleaned = `File: ${f.name}\n${txt.slice(0, 12000)}`;
        setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned);
        addHomeworkFromDiary(txt);
        setReadingFile(false);
        return;
      }
      if (name.endsWith(".pdf") || f.type === "application/pdf") {
        const arrayBuffer = await f.arrayBuffer();
        const pdfjs: any = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";
        for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((it: any) => it.str).join(" ");
          fullText += `\nPage ${i}: ${pageText}`;
        }
        if (!fullText.trim()) fullText = "PDF has no selectable text. It may be a scanned image. Try uploading as image.";
        const cleaned = `File: ${f.name}\n${fullText.slice(0, 12000)}`;
        setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned);
        addHomeworkFromDiary(fullText);
        setReadingFile(false);
        return;
      }
      if (name.endsWith(".docx")) {
        const arrayBuffer = await f.arrayBuffer();
        const mammoth: any = await import("mammoth");
        const result = await mammoth.extractRawText({ arrayBuffer });
        const txt = result.value || "Could not read Word file.";
        const cleaned = `File: ${f.name}\n${txt.slice(0, 12000)}`;
        setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned);
        addHomeworkFromDiary(txt);
        setReadingFile(false);
        return;
      }
      if (name.endsWith(".doc")) {
        alert("Old .doc format. Please save as .docx or PDF and upload again for best reading.");
        setReadingFile(false);
        return;
      }
      if (f.type.startsWith("image/") || name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png") || name.endsWith(".webp") || name.endsWith(".heic")) {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(f);
        });
        const res = await fetch("/api/read-file", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, fileName: f.name, mode: "read" }),
        }).then(r => r.json());
        if (res.text) {
          const cleaned = `[Image Read: ${f.name}]\n${res.text}`;
          setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned);
          addHomeworkFromDiary(res.text);
          setReadingFile(false);
          return;
        }
        try {
          const Tesseract: any = await import("tesseract.js");
          const { data } = await Tesseract.recognize(base64, "eng+urd", { logger: () => {} });
          const ocrText = data.text || "Could not read text from image. Try a clearer photo with good light.";
          const cleaned = `[Image Read (OCR): ${f.name}]\n${ocrText}`;
          setText(prev => prev ? prev + `\n\n${cleaned}` : cleaned);
          addHomeworkFromDiary(ocrText);
        } catch {
          setText(prev => prev + `\n[Image: ${f.name} - Could not read text. Try a clearer photo.]`);
        }
        setReadingFile(false);
        return;
      }
      setText(prev => prev ? prev + ` [Attached: ${f.name} - ${f.type || "file"}]` : `[Attached: ${f.name}]`);
    } catch (e) {
      setText(prev => prev + ` [Attached: ${f.name} - Could not read file]`);
    }
    setReadingFile(false);
  };

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); return; }
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    const rec = new SR();
    recogRef.current = rec;
    rec.lang = tutorLangRef.current;
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = async (e: any) => {
      const spoken = e.results[0][0].transcript;
      setListening(false);
      if (spoken) {
        const dl = detectLanguage(spoken);
        tutorLangRef.current = dl;
        setTutorLang(dl);
        if (handsFreeRef.current) await send(spoken);
        else setText((prev) => (prev ? prev + " " + spoken : spoken));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  };

  const toggleHandsFree = () => {
    const next = !handsFree;
    setHandsFree(next); handsFreeRef.current = next;
    if (next) setTimeout(() => toggleVoice(), 300);
    else { try { recogRef.current?.stop(); } catch {} stopAllSpeech(); setListening(false); }
  };

  if (!hydrated) return <div className="p-6 text-white">Loading...</div>;
  if (!galaxy) return <div className="p-6 text-white">Galaxy not found. <Link href="/" className="underline">Home</Link></div>;

  return (
    <div className="h-[100dvh] bg-[#080b12] text-white w-full max-w-3xl mx-auto flex flex-col overflow-hidden select-text relative">
      <header className="p-3 sm:p-4 border-b border-white/10 shrink-0 bg-[#080b12] z-10">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img src="/icon-512.png" alt="AetherPulse" className="w-7 h-7 rounded-full object-cover" />
            <span className="text-sm text-white/50">Back</span>
          </Link>
          {handsFree && <span className="ml-auto text-[11px] bg-green-600 px-2 py-1 rounded-full">Hands-Free ON</span>}
          {galaxy.id !== "tutor" && (
            <button onClick={handleDeleteThisGalaxy} className="ml-auto text-[11px] bg-red-600/20 text-red-300 px-2 py-1 rounded-full">🗑 Delete Galaxy</button>
          )}
        </div>
        <h1 className="text-lg sm:text-xl font-bold mt-2 truncate select-text">{galaxy.name}</h1>
        <p className="text-xs text-white/60 truncate select-text">{galaxy.summary || "Ask anything."}</p>
        {blackHoleMode && <p className="text-[11px] text-violet-300 mt-1">Black Hole Mode - Truth Check</p>}
      </header>

      {revision && (
        <div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs">
          <p className="font-medium">Yesterday Revision Ready</p>
          <p className="text-white/70 mt-1 truncate">{revision}</p>
          <div className="flex gap-2 mt-2">
            <button onClick={startRevision} className="bg-violet-600 px-3 py-1.5 rounded-full">Start Revision</button>
            <button onClick={() => setRevision(null)} className="bg-white/10 px-3 py-1.5 rounded-full">Skip</button>
          </div>
        </div>
      )}
      {/* ADVANCE: Pending Alert 6PM */}
      {pendingAlert && (
        <div className="mx-3 mt-2 bg-red-600/20 border border-red-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
          <span>⚠️ {homework.filter(h => !h.done).length} homework pending at 6 PM - Alert Parent?</span>
          <button onClick={sendAlertToParent} className="bg-red-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Alert Parent</button>
        </div>
      )}
      {reportReady && (
        <div className="mx-3 mt-2 bg-green-600/20 border border-green-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
          <span>Daily Report is ready for Parent</span>
          <button onClick={sendReportToParent} className="bg-green-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Send Now</button>
        </div>
      )}
      {/* ADVANCE: Weekly Report Sunday */}
      {weeklyReady && (
        <div className="mx-3 mt-2 bg-blue-600/20 border border-blue-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
          <span>📊 Weekly Report ready - Sunday Summary</span>
          <button onClick={sendWeeklyToParent} className="bg-blue-600 px-3 py-1.5 rounded-full ml-2 shrink-0">Send Weekly</button>
        </div>
      )}
      {quizReady && (
        <div className="mx-3 mt-2 bg-amber-500/20 border border-amber-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
          <span>All homework done. Auto Quiz is ready.</span>
          <button onClick={startAutoQuiz} className="bg-amber-500 text-black px-3 py-1.5 rounded-full ml-2 shrink-0">Start Quiz</button>
        </div>
      )}
      {creatorStatus && (
        <div className="mx-3 mt-2 bg-violet-600/20 border border-violet-400/40 rounded-xl p-3 text-xs text-center">{creatorStatus}</div>
      )}
      {lastFile && lastFile.format !== "image" && (
        <div className="mx-3 mt-2 bg-emerald-600/20 border border-emerald-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
          <span>✅ {lastFile.format.toUpperCase()} ready: {lastFile.title.slice(0, 30)} - Check Downloads folder</span>
          <button onClick={() => setLastFile(null)} className="bg-white/10 px-2 py-1 rounded-full ml-2 shrink-0">Hide</button>
        </div>
      )}
      {generatingImage && <div className="mx-3 mt-2 bg-white/5 rounded-xl p-3 text-xs text-center">Generating image... please wait</div>}
      {generatedImage && (
        <div className="mx-3 mt-2 bg-white/5 rounded-xl p-3">
          <img src={generatedImage} alt="Generated" className="w-full rounded-lg" />
          <div className="flex gap-2 mt-2">
            <a href={generatedImage} download="aether-image.jpg" className="flex-1 bg-violet-600 text-center py-2 rounded-lg text-xs">Download Image</a>
            <button onClick={() => setGeneratedImage(null)} className="px-3 bg-white/10 py-2 rounded-lg text-xs">Close</button>
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 min-h-0 p-3 sm:p-4 space-y-3 overflow-y-auto select-text" style={{ height: "70vh" }}>
        {msgs.length === 0 && <div className="bg-white/5 rounded-xl p-4 text-xs text-white/70 select-text">Try Creator: Ask for PPT, PDF, Word, Excel, CSV, Graph, Photo.<br />Example: Make PPT on Photosynthesis</div>}
        {msgs.length > 10 && !showAll && <button onClick={() => setShowAll(true)} className="w-full text-xs text-violet-300 bg-white/5 py-2.5 rounded-full">Load {msgs.length - 10} older messages</button>}
        {visibleMsgs.map(m => (
          <div key={m.id} className={`rounded-2xl p-3 max-w-[92%] sm:max-w-[90%] ${m.role === "user" ? "bg-violet-600 ml-auto" : "bg-white/5"}`}>
            {m.source === "local" && m.role === "assistant" && <div className="text-[11px] text-amber-300 mb-1">Offline / Local - AI not connected</div>}
            {m.source === "ai" && <div className="text-[11px] text-emerald-300 mb-1">Source: AI</div>}
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words select-text" style={{ userSelect: "text" }}>{m.text}</p>
            {m.blackHole && (
              <div className="mt-3 text-xs space-y-2 border-t border-white/10 pt-2 select-text">
                <div><b>Claims:</b>{m.blackHole.claims.map((c, i) => (<div key={i} className="text-white/80 select-text">• {c.claim} — <span className="text-white/50">Evidence: {c.evidence} • {c.sourceNote}</span></div>))}</div>
                <div><b>Confidence:</b> {m.blackHole.confidence}%</div>
                <div><b>Strongest counter-view:</b> {m.blackHole.counterView}</div>
                <div><b>What we don&apos;t know:</b> {m.blackHole.unknown}</div>
                <div><b>Next step:</b> {m.blackHole.nextStep}</div>
              </div>
            )}
            {m.role === "assistant" && !blackHoleMode && (
              <div className="flex gap-2 mt-2 text-xs">
                <button onClick={() => speakInTutorLang(m.text.slice(0, 1500))} className="bg-white/10 px-2 py-1 rounded">Listen</button>
                {speaking && <button onClick={stopAllSpeech} className="bg-red-600 px-2 py-1 rounded">Stop</button>}
              </div>
            )}
          </div>
        ))}
        {sending && <div className="text-xs text-white/50">{blackHoleMode ? "Black Hole is checking..." : "Thinking..."}</div>}
        {listening && <div className="text-xs text-red-400">Listening... speak now</div>}
        {speaking && <div className="text-xs text-amber-300">Aether is speaking...</div>}
      </div>

      <div className="shrink-0 bg-[#080b12]/95 backdrop-blur border-t border-white/10 p-3 max-h-[30vh] overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => setShowControls(!showControls)} className="w-full text-xs text-white/60 bg-white/5 py-2 rounded-full mb-2">
            {showControls ? "Hide Controls - Expand Reading" : "Show Controls / Homework / Parent"}
          </button>

          {showControls && (
            <>
              {attached && (
                <div className="flex items-center gap-2 pb-2 flex-wrap">
                  <span className="text-xs bg-violet-600/20 text-violet-200 px-3 py-1 rounded-full truncate">{attached}</span>
                  {readingFile && <span className="text-xs text-amber-300">Reading file... Homework will be made automatically.</span>}
                  <button onClick={() => setAttached(null)} className="text-xs text-red-400">Remove</button>
                </div>
              )}

              <div className="flex gap-2 mb-2 flex-wrap items-center">
                <span className="px-3 py-1.5 rounded-full text-xs bg-amber-500 text-black font-medium">Tutor ON</span>
                <button onClick={() => setAutoSpeak(!autoSpeak)} className={`px-3 py-1.5 rounded-full text-xs ${autoSpeak ? "bg-emerald-600" : "bg-white/10"}`}>{autoSpeak ? "Auto Voice ON" : "Auto Voice OFF"}</button>
                <button onClick={toggleHandsFree} className={`px-3 py-1.5 rounded-full text-xs ${handsFree ? "bg-green-600" : "bg-white/10"}`}>{handsFree ? "Hands-Free ON" : "Hands-Free"}</button>
                <button onClick={() => setShowParentSetup(!showParentSetup)} className="px-3 py-1.5 rounded-full text-xs bg-white/10">Parent: {parentNumber ? parentNumber : "Add WhatsApp"}</button>
                <button onClick={sendReportToParent} className="px-3 py-1.5 rounded-full text-xs bg-green-600 font-medium">Send Report to Parent</button>
                <button onClick={sendWeeklyToParent} className="px-3 py-1.5 rounded-full text-xs bg-blue-600 font-medium">Send Weekly Report</button>
              </div>

              {showParentSetup && (
                <div className="bg-white/5 rounded-xl p-3 mb-2 space-y-2">
                  <p className="text-xs font-medium">Parent WhatsApp Setup</p>
                  <input value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Student name - e.g. Nishaal" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <input value={studentClass} onChange={e => setStudentClass(e.target.value)} placeholder="Class - e.g. Class 7" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <input value={parentNumber} onChange={e => setParentNumber(e.target.value)} placeholder="Parent WhatsApp - e.g. 03001234567" className="w-full bg-black/30 rounded-lg px-3 py-2 text-xs outline-none" />
                  <button onClick={saveParentSettings} className="w-full bg-violet-600 py-2 rounded-lg text-xs">Save</button>
                  <p className="text-[11px] text-white/50">Number is saved only on this phone.</p>
                </div>
              )}

              {homework.length > 0 && (
                <div className="bg-white/5 rounded-xl p-3 mb-2">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-medium">Today Homework - {studentName}</p>
                    <span className="text-xs text-emerald-300">{homework.filter(h => h.done).length}/{homework.length} Done</span>
                  </div>
                  {homework.map(h => (
                    <label key={h.id} className="flex items-center gap-2 py-1.5 text-xs">
                      <input type="checkbox" checked={h.done} onChange={() => setHomework(prev => prev.map(x => x.id === h.id ? { ...x, done: !x.done } : x))} className="w-4 h-4 accent-green-500" />
                      <span className={h.done ? "line-through text-white/50" : ""}>{h.task}</span>
                    </label>
                  ))}
                  <div className="flex gap-2 mt-2">
                    <button onClick={sendReportToParent} className="flex-1 bg-green-600 py-2 rounded-lg text-xs">Send WhatsApp Report</button>
                    <button onClick={sendWeeklyToParent} className="flex-1 bg-blue-600 py-2 rounded-lg text-xs">Send Weekly</button>
                    <button onClick={() => { const t = prompt("Enter new homework:"); if (t) setHomework(prev => [...prev, { id: String(Date.now()), task: t, done: false }]); }} className="px-3 bg-white/10 py-2 rounded-lg text-xs">+ Add</button>
                    {homework.every(h => h.done) && <button onClick={startAutoQuiz} className="px-3 bg-amber-500 text-black py-2 rounded-lg text-xs">Start Quiz</button>}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex gap-2 items-center">
            <button onClick={toggleVoice} className={`w-11 h-11 rounded-full shrink-0 text-lg ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "Stop" : "Mic"}</button>
            <ChatInput value={text} onChange={setText} onSend={() => send()} placeholder={blackHoleMode ? "Paste a claim to check..." : handsFree ? "Hands-Free is ON - Just speak" : "Ask Tutor... e.g. Make PPT on Photosynthesis"} buttonText="Send" onFile={handleFile} />
          </div>
          {handsFree && <div className="text-xs mt-2 text-green-300">Hands-Free: Aether speaks, then listens automatically. Just talk.</div>}
        </div>
      </div>

      <button
        onClick={toggleBlackHole}
        title={blackHoleMode ? "Black Hole ON - Tap to turn OFF" : "Black Hole - Truth Check"}
        className={`fixed bottom-24 right-3 z-50 w-9 h-9 rounded-full text-[13px] flex items-center justify-center shadow-lg border ${blackHoleMode ? "bg-black text-white border-violet-400" : "bg-white/10 text-white/60 border-white/10"}`}
      >
        {blackHoleMode ? "●" : "○"}
      </button>
    </div>
  );
          }
