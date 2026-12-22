"use client";
import { create } from "zustand";
import type { Galaxy, Message, MemoryItem, Mission, BlackHoleResult } from "@/types";
import { loadPersisted, savePersisted, uid } from "@/lib/storage";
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
import { isImageEdit, imageEditPrompt } from "@/lib/imageEditPro";

type State = {
  galaxies: Galaxy[];
  messages: Message[];
  memories: MemoryItem[];
  missions: Mission[];
  hydrated: boolean;
  hydrate: () => void;
  persist: () => void;
  createGalaxy: (name: string, icon?: string, color?: string) => string;
  updateGalaxySummary: (id: string, summary: string) => void;
  deleteGalaxy: (id: string) => void;
  sendMessage: (galaxyId: string, text: string, mode: "chat" | "blackhole") => Promise<string | null>;
  pinMessage: (id: string) => void;
  addMemory: (category: MemoryItem["category"], text: string, galaxyId?: string) => void;
  deleteMemory: (id: string) => void;
  toggleMemory: (id: string) => void;
  addMission: (title: string, galaxyId: string, sourceMessageId?: string) => void;
  toggleMission: (id: string) => void;
};

const DEFAULT_GALAXIES: Galaxy[] = [
  { id: "research", name: "Research", icon: "🔬", color: "#38bdf8", summary: "What you're investigating", createdAt: Date.now(), lastActive: Date.now() },
  { id: "news", name: "News & Current Events", icon: "📰", color: "#f59e0b", summary: "Claims to pressure for truth", createdAt: Date.now(), lastActive: Date.now() },
  { id: "personal", name: "Personal Decisions", icon: "🧭", color: "#a78bfa", summary: "Decisions + what matters to you", createdAt: Date.now(), lastActive: Date.now() },
  { id: "learning", name: "Learning", icon: "📚", color: "#34d399", summary: "What you're learning", createdAt: Date.now(), lastActive: Date.now() },
  { id: "tutor", name: "Aether Tutor - For Nishaal & All Kids", icon: "🎓", color: "#f59e0b", summary: "Home tutor for kids - Homework, Diary, Tests, Science", createdAt: Date.now(), lastActive: Date.now() },
];

function isWritingRequest(text: string) {
  const t = text.toLowerCase();
  return (
    t.includes("essay") || t.includes("mazmoon") || t.includes("write") || t.includes("likh") ||
    t.includes("story") || t.includes("kahani") || t.includes("poem") || t.includes("poetry") ||
    t.includes("letter") || t.includes("application") || t.includes("dar khwast") ||
    t.includes("speech") || t.includes("taqreer") || t.includes("assignment") ||
    t.includes("paragraph") || t.includes("article") || t.includes("summary") ||
    t.includes("make a") || t.includes("create a") || t.includes("explain in detail") ||
    t.includes("long") || t.includes("detailed") || t.includes("full") ||
    t.includes("samjhao") || t.includes("samjha") || t.includes("homework") || t.includes("test") ||
    t.includes("quiz") || t.includes("diary") || t.includes("nishaal") ||
    t.includes("ppt") || t.includes("slides") || t.includes("presentation") ||
    t.includes("pdf") || t.includes("word") || t.includes("docx") || t.includes("excel") ||
    t.includes("csv") || t.includes("sheet") || t.includes("chart") || t.includes("graph") ||
    t.includes("photo") || t.includes("image") || t.includes("picture")
  );
}

function isTruthCheckRequest(text: string) {
  const t = text.toLowerCase();
  return (
    t.includes("is this true") || t.includes("is this headline") || t.includes("fact check") ||
    t.includes("verify") || t.includes("is it reliable") || t.includes("kya ye sach")
  );
}

function proPromptFor(galaxyId: string, clean: string) {
  if (galaxyId === "tutor") return "";
  if (isImageEdit(clean)) return imageEditPrompt(clean);
  if (isDeepSearchPro(clean)) return deepSearchPrompt(clean);
  if (isNewsBrief(clean)) return newsBriefPrompt(clean);
  if (isLinkSummary(clean)) return linkSummaryPrompt(extractUrl(clean), clean);
  if (isFileAnalysis(clean)) return fileAnalysisPrompt(clean, clean);
  if (isDataAnalysis(clean)) return dataAnalysisPrompt(clean, clean);
  if (isThinkMode(clean)) return thinkPrompt(clean);
  if (isCanvasEdit(clean)) return canvasEditPrompt(clean, clean);
  if (isTranslate(clean)) return translatePrompt(clean);
  if (isVoiceConversation(clean)) return voiceConversationPrompt(clean);
  return "";
}

export const useAether = create<State>((set, get) => ({
  galaxies: DEFAULT_GALAXIES,
  messages: [],
  memories: [],
  missions: [],
  hydrated: false,
  hydrate: () => {
    const saved = loadPersisted();
    if (saved) {
      const savedGalaxies: Galaxy[] = saved.galaxies ?? [];
      const merged = savedGalaxies.map(g => {
        const d = DEFAULT_GALAXIES.find(x => x.id === g.id);
        if (d) return { ...g, name: d.name, icon: d.icon, color: d.color, summary: d.summary };
        const bad = !g.icon || ["🖼️", "🖼", "❓"].includes(g.icon.trim());
        return bad ? { ...g, icon: "🌌" } : g;
      });
      for (const d of DEFAULT_GALAXIES) {
        if (!merged.find(g => g.id === d.id)) merged.push(d);
      }
      const seen = new Map<string, Galaxy>();
      const idMap = new Map<string, string>();
      const deduped: Galaxy[] = [];
      for (const g of merged) {
        const key = g.name.toLowerCase().trim();
        const first = seen.get(key);
        if (first) {
          idMap.set(g.id, first.id);
          first.lastActive = Math.max(first.lastActive || first.createdAt || 0, g.lastActive || g.createdAt || 0);
        } else {
          seen.set(key, g);
          deduped.push(g);
        }
      }
      const messages = (saved.messages ?? []).map((m: Message) =>
        idMap.has(m.galaxyId) ? { ...m, galaxyId: idMap.get(m.galaxyId)! } : m
      );
      deduped.sort((a, b) => (a.id === "tutor" ? -1 : b.id === "tutor" ? 1 : 0));
      set({ galaxies: deduped, messages, memories: saved.memories ?? [], missions: saved.missions ?? [], hydrated: true });
      get().persist();
    }
    else set({ hydrated: true });
  },
  persist: () => {
    const s = get();
    savePersisted({ galaxies: s.galaxies, messages: s.messages, memories: s.memories, missions: s.missions });
  },
  createGalaxy: (name, icon = "🌌", color = "#7c3aed") => {
    const cleanName = name.trim() || "New Galaxy";
    const existing = get().galaxies.find(
      g => g.name.toLowerCase().trim() === cleanName.toLowerCase()
    );
    if (existing) {
      set(s => ({ galaxies: s.galaxies.map(g => g.id === existing.id ? { ...g, lastActive: Date.now() } : g) }));
      get().persist();
      return existing.id;
    }
    const id = uid();
    const g: Galaxy = { id, name: cleanName, icon, color, summary: "", createdAt: Date.now(), lastActive: Date.now() };
    set(s => ({ galaxies: [...s.galaxies, g] }));
    get().persist();
    return id;
  },
  updateGalaxySummary: (id, summary) => {
    set(s => ({ galaxies: s.galaxies.map(g => g.id === id ? { ...g, summary, lastActive: Date.now() } : g) }));
    get().persist();
  },
  deleteGalaxy: (id) => {
    set(s => ({ galaxies: s.galaxies.filter(g => g.id !== id), messages: s.messages.filter(m => m.galaxyId !== id), missions: s.missions.filter(m => m.galaxyId !== id) }));
    get().persist();
  },
  sendMessage: async (galaxyId, text, mode) => {
    const clean = text.trim();
    if (!clean) return null;
    const userMsg: Message = { id: uid(), galaxyId, role: "user", text: clean, createdAt: Date.now() };
    set(s => ({
      messages: [...s.messages, userMsg],
      galaxies: s.galaxies.map(g => g.id === galaxyId ? { ...g, lastActive: Date.now() } : g),
    }));
    get().persist();
    if (galaxyId !== "tutor" && isMemorySave(clean)) {
      saveMemoryPro(clean);
      const reply = "Saved to Memory Pro.";
      const aiMsg: Message = { id: uid(), galaxyId, role: "assistant", text: reply, createdAt: Date.now(), source: "local" };
      set(s => ({ messages: [...s.messages, aiMsg] }));
      get().persist();
      return reply;
    }
    if (galaxyId !== "tutor" && isReminder(clean)) {
      saveReminderPro(clean);
      const reply = "Saved to Tasks and Reminders Pro.";
      const aiMsg: Message = { id: uid(), galaxyId, role: "assistant", text: reply, createdAt: Date.now(), source: "local" };
      set(s => ({ messages: [...s.messages, aiMsg] }));
      get().persist();
      return reply;
    }
    const mems = get().memories.filter(m => m.active);
    const memoryText = mems.map(m => `- [${m.category}] ${m.text}`).join("\n");
    const history = get().messages.filter(m => m.galaxyId === galaxyId).slice(-10).map(m => ({ role: m.role, text: m.text }));
    const writing = isWritingRequest(clean);
    const truthCheck = isTruthCheckRequest(clean);
    const proPrompt = proPromptFor(galaxyId, clean);
    const effectiveMode = truthCheck ? "blackhole" : (galaxyId === "tutor" ? "chat" : (proPrompt ? "chat" : (writing ? "chat" : mode)));
    const detectLangForAI = (txt: string) => {
      if (/[\u0600-\u06FF]/.test(txt)) return "Urdu script";
      const t = txt.toLowerCase();
      const romanUrdu = ["kya", "kaise", "kyun", "kab", "kahan", "kis", "mera", "meri", "tumhara", "samjhao", "batao", "karo", "hai", "hain", "nahi", "acha"];
      if (romanUrdu.some(w => t.split(/\s+/).includes(w))) return "Roman Urdu";
      return "English";
    };
    const userLang = detectLangForAI(clean);
    const nowPK = new Date().toLocaleString("en-PK", { timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
    const followInstruction = `CURRENT TIME IN PAKISTAN: ${nowPK}. If user asks what time is it, answer with this exact time. Never say you don't know the time.
${proPrompt ? `PRO MODE ACTIVE - FOLLOW THIS FIRST:\n${proPrompt}\n` : ""}
LANGUAGE RULE - VERY IMPORTANT:
- User language is: ${userLang}
- Reply in EXACTLY the same language as the user.
- If user wrote in Urdu script, reply in Urdu script - FULL Urdu, no English words except science names like Photosynthesis, Glucose, Oxygen.
- If user wrote in Roman Urdu, reply in Roman Urdu.
- If user wrote in English, reply in English.
- Default language is English if language is unclear.
- Never switch language unless user switches.
- For Class 7 kids, use easy words, short sentences.
FOLLOW USER EXACTLY. User is boss.
REMEMBER: Founder is Nasir Khan from Wana, South Waziristan, Khyber Pakhtunkhwa, Pakistan. Nishaal is his beloved daughter. AetherPulse is dedicated to Nishaal, made for all kids. If asked about Nishaal, answer with love: She is Nasir's daughter and the inspiration of this app.
    - If user says essay, write FULL essay 600-1000 words: Introduction, 4-5 body paragraphs, Conclusion. Do NOT shorten, do NOT give summary.
    - If user says long/detailed/full, give LONG detailed answer.
    - If user says short, give short.
    - If user asks story/poem/letter/application/speech/assignment/homework/test/quiz/diary, WRITE IT FULLY in that format. Teach step-by-step, do not just give answer.
    - If user is a kid / tutor mode, explain like a kind teacher, easy words, encouragement. Urdu / Roman Urdu if user uses Urdu.
    - Never say "here is a brief overview" when user asked for full.
    - Match format user asked: headings, points, paragraphs.
CREATOR RULES - VERY IMPORTANT FOR FILE GENERATION:
- If user asks for PPT / Slides / Presentation: Return content as: # Slide Title on first line, then bullet points with - . One section per slide. 5-6 slides max, not 8. Each bullet max 15 words, easy words. No extra intro, no "Here is your PPT". Example format:
# Photosynthesis Kya Hai?
- Poday apna khana khud banatay hain
- Suraj ki roshni se
# Zaroorat Ki Cheezain
- Suraj ki roshni
- Pani
- Carbon Dioxide
- If user asks for CSV: Return data as lines with comma separator. First line is header. No extra text. CRITICAL: Each student = ONE line only. Never break a name across lines. Never wrap. Example: Fatima Ahmed,102,Mathematics,92,A+ on ONE line.
- If user asks for Excel / Sheet / Spreadsheet: Return data as lines with | separator: e.g. Name | Math | Science | English | Total. First line is header. No extra text. CRITICAL: Each student = ONE line only. Never break a name across lines. Example: Fatima Ahmed | 92 | 95 | 94 | 281 on ONE line. CRITICAL: Total column MUST be correct sum of marks. Calculate carefully: 92+95+94=281. Double-check every total before replying.
- If user asks for PDF / Word / Doc / Document: Return clean full document with headings # and ##, no markdown symbols like **. Full content.
- If user asks for Graph / Chart: Return ONLY lines like Math: 85, English: 90. No intro, no description, no image prompt, no extra words. Each subject on its own line.
- If user asks for Essay / Article: Write full 600-1000 words, Introduction, 4-5 paragraphs, Conclusion.
- If user asks for Photo / Image / Picture / Draw: Start your reply with "IMAGE PROMPT: " then describe the image in detail in one paragraph, visual, colorful, for kids. CRITICAL: Never ask for text, letters, words, certificate, book page in the image. AI cannot draw text. Describe only visual scene. No text in image.
- If user asks for Video: Return a full video script: Scene 1, Scene 2, Narration, Visuals. Say "This script can be used in CapCut to make video."`;
    try {
      if (effectiveMode === "chat") {
        const studentName = typeof window !== "undefined" ? (localStorage.getItem("aether_student_name") || "Nishaal") : "Nishaal";
        const studentClass = typeof window !== "undefined" ? (localStorage.getItem("aether_student_class") || "Class 1") : "Class 1";
        const level = typeof window !== "undefined" ? (localStorage.getItem(`aether_level_${studentName.toLowerCase().replace(/\s+/g, "_")}`) || localStorage.getItem("aether_level") || "1") : "1";
        const myMemory = typeof window !== "undefined" ? (localStorage.getItem(`aether_memory_${studentName.toLowerCase().replace(/\s+/g, "_")}`) || "") : "";
        const combinedMemory = [memoryText, loadMemoryPro(), myMemory ? `My Memory (Per Student): ${myMemory}` : ""].filter(Boolean).join("\n");
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: clean, prompt: clean, memory: combinedMemory, history, instruction: followInstruction, isWriting: writing, language: userLang, studentName, studentClass, level, student: studentName }),
        });
        const data = await res.json();
        if (data?.ok && data?.text) {
          const aiMsg: Message = { id: uid(), galaxyId, role: "assistant", text: data.text, createdAt: Date.now(), source: "ai" };
          set(s => ({ messages: [...s.messages, aiMsg] }));
          get().persist();
          if (galaxyId !== "tutor" && isVoiceConversation(clean)) speakText(data.text);
          return data.text as string;
        } else {
          const errMsg: Message = { id: uid(), galaxyId, role: "assistant", text: `API ERROR: ${data?.error || "Unknown error"}\n\nScreenshot this.`, createdAt: Date.now(), source: "local" };
          set(s => ({ messages: [...s.messages, errMsg] }));
          get().persist();
          return null;
        }
      } else {
        const res = await fetch("/api/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ parentA: clean, parentB: memoryText || "No memory provided. Analyze the claim on its own." }),
        });
        const data = await res.json();
        if (data?.ok && data?.title) {
          let confidence = 50;
          const sources = data.sources || [];
          if (sources.length >= 2) confidence += 15;
          if (sources.length >= 3) confidence += 10;
          if (data.searched) confidence += 10;
          if (data.weather) confidence += 10;
          if (data.irrelevant) confidence -= 25;
          if (sources.length === 0) confidence -= 20;
          confidence = Math.max(15, Math.min(95, data.novelty ?? confidence));
          const bh: BlackHoleResult = {
            answer: `${data.title}\n\n${data.description}${sources.length ? `\n\nSources:\n${sources.map((s: string) => `- ${s}`).join("\n")}` : ""}`,
            claims: [{ claim: clean.slice(0, 200), evidence: data.searched ? "Strong" : "Weak", sourceNote: sources.length ? `Web search: ${sources.slice(0, 3).join(", ")}` : "AI analysis, web search returned no results." }],
            confidence,
            counterView: data.firstStep || "Ask Black Hole: 'Give me the strongest counter-argument' for a steelman view.",
            unknown: data.experiment || "Full evidence check needs source links + Deep Pressure (V2).",
            nextStep: data.experiment || "Paste the source text for a deeper check.",
            usedMemory: mems.map(m => m.text).slice(0, 3),
          };
          const aiMsg: Message = { id: uid(), galaxyId, role: "assistant", text: bh.answer, createdAt: Date.now(), blackHole: bh, source: "ai" };
          set(s => ({ messages: [...s.messages, aiMsg] }));
          get().persist();
          return bh.answer;
        } else {
          const errMsg: Message = { id: uid(), galaxyId, role: "assistant", text: `API ERROR: ${data?.error || "Unknown error"}\n\nScreenshot this.`, createdAt: Date.now(), source: "local" };
          set(s => ({ messages: [...s.messages, errMsg] }));
          get().persist();
          return null;
        }
      }
    } catch (e: any) {
      const errMsg: Message = { id: uid(), galaxyId, role: "assistant", text: `API FAILED: ${e?.message || "fetch failed"}\n\nScreenshot this.`, createdAt: Date.now(), source: "local" };
      set(s => ({ messages: [...s.messages, errMsg] }));
      get().persist();
      return null;
    }
  },
  pinMessage: (id) => {
    set(s => ({ messages: s.messages.map(m => m.id === id ? { ...m, pinned: !m.pinned } : m) }));
    get().persist();
  },
  addMemory: (category, text, galaxyId) => {
    const m: MemoryItem = { id: uid(), category, text: text.trim().slice(0, 500), sourceGalaxyId: galaxyId, createdAt: Date.now(), active: true };
    if (!m.text) return;
    set(s => ({ memories: [m, ...s.memories] }));
    get().persist();
  },
  deleteMemory: (id) => { set(s => ({ memories: s.memories.filter(m => m.id !== id) })); get().persist(); },
  toggleMemory: (id) => { set(s => ({ memories: s.memories.map(m => m.id === id ? { ...m, active: !m.active } : m) })); get().persist(); },
  addMission: (title, galaxyId, sourceMessageId) => {
    const m: Mission = { id: uid(), title: title.trim().slice(0, 200), galaxyId, status: "open", sourceMessageId, createdAt: Date.now() };
    if (!m.title) return;
    set(s => ({ missions: [m, ...s.missions] }));
    get().persist();
  },
  toggleMission: (id) => { set(s => ({ missions: s.missions.map(m => m.id === id ? { ...m, status: m.status === "open" ? "done" : "open" } : m) })); get().persist(); },
}));
