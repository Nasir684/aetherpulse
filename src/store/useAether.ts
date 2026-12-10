"use client";
import { create } from "zustand";
import type { Galaxy, Message, MemoryItem, Mission, BlackHoleResult } from "@/types";
import { loadPersisted, savePersisted, uid } from "@/lib/storage";
import { localBlackHole } from "@/lib/blackhole";

type State = {
  galaxies: Galaxy[];
  messages: Message[];
  memories: MemoryItem[];
  missions: Mission[];
  hydrated: boolean;
  hydrate: () => void;
  persist: () => void;
  // Galaxies
  createGalaxy: (name: string, icon?: string, color?: string) => string;
  updateGalaxySummary: (id: string, summary: string) => void;
  deleteGalaxy: (id: string) => void;
  // Chat
  sendMessage: (galaxyId: string, text: string, mode: "chat" | "blackhole") => Promise<void>;
  pinMessage: (id: string) => void;
  // Memory - TOLD ONLY, never auto from sensors
  addMemory: (category: MemoryItem["category"], text: string, galaxyId?: string) => void;
  deleteMemory: (id: string) => void;
  toggleMemory: (id: string) => void;
  // Missions
  addMission: (title: string, galaxyId: string, sourceMessageId?: string) => void;
  toggleMission: (id: string) => void;
};

const DEFAULT_GALAXIES: Galaxy[] = [
  { id: "research", name: "Research", icon: "🔬", color: "#38bdf8", summary: "What you're investigating", createdAt: Date.now() },
  { id: "news", name: "News & Current Events", icon: "📰", color: "#f59e0b", summary: "Claims to pressure for truth", createdAt: Date.now() },
  { id: "personal", name: "Personal Decisions", icon: "🧭", color: "#a78bfa", summary: "Decisions + what matters to you", createdAt: Date.now() },
  { id: "learning", name: "Learning", icon: "📚", color: "#34d399", summary: "What you're learning", createdAt: Date.now() },
];

export const useAether = create<State>((set, get) => ({
  galaxies: DEFAULT_GALAXIES,
  messages: [],
  memories: [],
  missions: [],
  hydrated: false,

  hydrate: () => {
    const saved = loadPersisted();
    if (saved) set({ galaxies: saved.galaxies ?? DEFAULT_GALAXIES, messages: saved.messages ?? [], memories: saved.memories ?? [], missions: saved.missions ?? [], hydrated: true });
    else set({ hydrated: true });
  },
  persist: () => {
    const s = get();
    savePersisted({ galaxies: s.galaxies, messages: s.messages, memories: s.memories, missions: s.missions });
  },

  createGalaxy: (name, icon = "🌌", color = "#7c3aed") => {
    const id = uid();
    const g: Galaxy = { id, name: name.trim() || "New Galaxy", icon, color, summary: "", createdAt: Date.now() };
    set(s => ({ galaxies: [...s.galaxies, g] }));
    get().persist();
    return id;
  },
  updateGalaxySummary: (id, summary) => {
    set(s => ({ galaxies: s.galaxies.map(g => g.id === id ? { ...g, summary } : g) }));
    get().persist();
  },
  deleteGalaxy: (id) => {
    set(s => ({ galaxies: s.galaxies.filter(g => g.id !== id), messages: s.messages.filter(m => m.galaxyId !== id), missions: s.missions.filter(m => m.galaxyId !== id) }));
    get().persist();
  },

  sendMessage: async (galaxyId, text, mode) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: Message = { id: uid(), galaxyId, role: "user", text: clean, createdAt: Date.now() };
    set(s => ({ messages: [...s.messages, userMsg] }));
    get().persist();

    // Relevant memory (active only) for this galaxy or global
    const mems = get().memories.filter(m => m.active);
    const memoryText = mems.map(m => `- [${m.category}] ${m.text}`).join("\n");

    if (mode === "blackhole") {
      try {
        const res = await fetch("/api/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ parentA: clean, parentB: memoryText || "No memory provided. Analyze the claim on its own.", }),
        });
        const data = await res.json();
        let bh: BlackHoleResult;
        let source: Message["source"] = "ai";
        if (data?.ok && data?.title) {
          // Our new API returns title/description format — map it to BlackHole structure
          bh = {
            answer: `${data.title}\n\n${data.description}`,
            claims: [{ claim: clean.slice(0, 200), evidence: "Weak", sourceNote: "AI analysis, no web search in V1." }],
            confidence: data.novelty ?? 70,
            counterView: "Ask Black Hole: 'Give me the strongest counter-argument' for a steelman view.",
            unknown: "Full evidence check needs source links + Deep Pressure (V2).",
            nextStep: data.firstStep || data.experiment || "Paste the source text for a deeper check.",
            usedMemory: mems.map(m => m.text).slice(0, 3),
          };
        } else {
  const aiMsg: Message = {
    id: uid(), galaxyId, role: "assistant",
    text: `⚠️ API ERROR: ${data?.error || "Unknown error"}\n\nScreenshot this.`,
    createdAt: Date.now(), source: "local",
  };
  set(s => ({ messages: [...s.messages, aiMsg] }));
  get().persist();
  return;
}
        }
        const aiMsg: Message = { id: uid(), galaxyId, role: "assistant", text: bh.answer, createdAt: Date.now(), blackHole: bh, source };
        set(s => ({ messages: [...s.messages, aiMsg] }));
      } catch {
        const bh = localBlackHole(clean);
        const offMsg: Message = { id: uid(), galaxyId, role: "assistant", text: bh.answer, createdAt: Date.now(), blackHole: bh, source: "local" };
        set(s => ({ messages: [...s.messages, offMsg] }));
      }
    } else {
      // Normal chat - simple, honest, uses memory context in prompt later via API if needed
      // V1: local echo + guidance, AI chat via Black Hole for now
      const reply: Message = {
        id: uid(), galaxyId, role: "assistant",
        text: mems.length
          ? `Got it. Using your memory:\n${mems.slice(0, 3).map(m => `• ${m.text}`).join("\n")}\n\nWant me to run this through Black Hole for a truth-pressure check? Toggle Black Hole and resend.`
          : `Got it. I saved this in ${galaxyId}. Want a truth-pressure check? Toggle Black Hole and resend, or tap "Remember this" to save it to Memory.`,
        createdAt: Date.now(), source: "local",
      };
      set(s => ({ messages: [...s.messages, reply] }));
    }
    get().persist();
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
