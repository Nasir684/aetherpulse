// src/store/useSimulation.tsx — Particle Simulation Store
"use client";

import { create } from "zustand";

export type ParticleVisibility = "Private" | "Public" | "Hidden";

export type Particle = {
  id: string;
  text: string;
  title: string;
  content: string;
  description: string;
  visibility: ParticleVisibility;
  galaxyId: string;
  mass: number;
  version: number;
  keywords: string[];
  parentIds: string[];
  parentAuthors: string[];
  authorId: string;
  energy: number;
  noveltyScore: number;
  history: string[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
};

export type Galaxy = {
  id: string;
  name: string;
  label: string;
  category: string;
  emoji: string;
  description: string;
  stars: string[];
  topKeywords: string[];
  brightness: number;
  status: string;
};

type Mission = {
  id: string;
  title: string;
  done: boolean;
};

type SimulationState = {
  particles: Particle[];
  galaxies: Galaxy[];
  missions: Mission[];
  selectedId: string | null;
  lastMessage: string;
  canvasWidth: number;
  canvasHeight: number;
  isRunning: boolean;
  addParticle: (text: string, description?: string) => void;
  removeParticle: (id: string) => void;
  clearParticles: () => void;
  updateParticle: (id: string, patch: Partial<Particle>) => void;
  setGalaxies: (galaxies: Galaxy[]) => void;
  setSelectedId: (id: string | null) => void;
  selectParticle: (id: string | null) => void;
  setLastMessage: (msg: string) => void;
  setSize: (width: number, height?: number) => void;
  setIsRunning: (running: boolean) => void;
  toggleRunning: () => void;
  stepPhysics: (dt?: number) => void;
  loadFromStorage: () => void;
  forgetMe: () => void;
  nextParticle: (id?: string) => void;
  keepParticle: (id?: string) => void;
  doIt: (id?: string) => void;
  improveParticle: (id: string, newText?: string) => void;
  publishParticle: (id?: string) => void;
  hideParticle: (id?: string) => void;
  forkGalaxy: (galaxyId?: string) => void;
};

const COLORS = ["#a78bfa", "#f472b6", "#fb923c", "#34d399", "#60a5fa", "#facc15"];

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function keywordsFrom(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2).slice(0, 8);
}

export const useSimulation = create<SimulationState>((set, get) => ({
  particles: [],
  galaxies: [],
  missions: [],
  selectedId: null,
  lastMessage: "",
  canvasWidth: 1200,
  canvasHeight: 800,
  isRunning: true,

  addParticle: (text: string, description?: string) => {
    const cleanText = text.trim().slice(0, 200);
    const cleanDesc = (description || "").trim().slice(0, 2000);
    if (!cleanText && !cleanDesc) return;

    const particle: Particle = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      title: cleanText,
      content: cleanDesc || cleanText,
      description: cleanDesc,
      visibility: "Private",
      galaxyId: "",
      mass: 1,
      version: 1,
      keywords: keywordsFrom(`${cleanText} ${cleanDesc}`),
      parentIds: [],
      parentAuthors: [],
      authorId: "anonymous",
      energy: 100,
      noveltyScore: 0.5,
      history: [cleanDesc || cleanText],
      x: 100 + Math.random() * 600,
      y: 100 + Math.random() * 300,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      color: randomColor(),
      size: 14 + Math.random() * 10,
    };

    set((s) => ({ particles: [...s.particles, particle], selectedId: particle.id }));
    try {
      localStorage.setItem("aetherpulse_particles", JSON.stringify(get().particles));
    } catch { /* ignore */ }
  },

  removeParticle: (id: string) =>
    set((s) => ({ particles: s.particles.filter((p) => p.id !== id) })),

  clearParticles: () => set({ particles: [] }),

  updateParticle: (id: string, patch: Partial<Particle>) =>
    set((s) => ({
      particles: s.particles.map((p) => (p.id === id ? { ...p, ...patch, history: [...p.history, p.content] } : p)),
    })),

  setGalaxies: (galaxies: Galaxy[]) => {
    const fixed = galaxies.map((g) => ({
      ...g,
      label: g.label || g.name || g.id,
      brightness: typeof g.brightness === "number" ? g.brightness : 1,
      status: g.status || "active",
    }));
    set({ galaxies: fixed });
  },

  setSelectedId: (id: string | null) => set({ selectedId: id }),

  selectParticle: (id: string | null) => set({ selectedId: id }),

  setLastMessage: (msg: string) => set({ lastMessage: msg }),

  setSize: (width: number, height?: number) => {
    if (typeof height === "number") {
      set({ canvasWidth: width, canvasHeight: height });
    } else {
      const selectedId = get().selectedId;
      if (selectedId) {
        set((s) => ({
          particles: s.particles.map((p) => (p.id === selectedId ? { ...p, size: width } : p)),
        }));
      } else {
        set({ canvasWidth: width });
      }
    }
  },

  setIsRunning: (running: boolean) => set({ isRunning: running }),

  toggleRunning: () => set((s) => ({ isRunning: !s.isRunning, lastMessage: s.isRunning ? "Paused." : "Running." })),

  stepPhysics: (dt?: number) => {
    if (!get().isRunning) return;
    const step = typeof dt === "number" && dt > 0 ? Math.min(dt, 0.05) : 1;
    const { canvasWidth, canvasHeight } = get();
    set((s) => ({
      particles: s.particles.map((p) => {
        let x = p.x + p.vx * step * 10;
        let y = p.y + p.vy * step * 10;
        let vx = p.vx;
        let vy = p.vy;
        const r = p.size || 14;
        if (x < r) { x = r; vx = Math.abs(vx); }
        if (x > canvasWidth - r) { x = canvasWidth - r; vx = -Math.abs(vx); }
        if (y < r) { y = r; vy = Math.abs(vy); }
        if (y > canvasHeight - r) { y = canvasHeight - r; vy = -Math.abs(vy); }
        return { ...p, x, y, vx, vy };
      }),
    }));
  },

  loadFromStorage: () => {
    try {
      const raw = localStorage.getItem("aetherpulse_particles");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Particle>[];
        if (Array.isArray(parsed)) {
          const fixed = parsed.map((p) => ({
            ...p,
            parentIds: p.parentIds || [],
            parentAuthors: p.parentAuthors || [],
            keywords: p.keywords || [],
            mass: p.mass ?? 1,
            version: p.version ?? 1,
            galaxyId: p.galaxyId || "",
            authorId: p.authorId || "anonymous",
            energy: p.energy ?? 100,
            noveltyScore: p.noveltyScore ?? 0.5,
            history: p.history || [p.content || p.text || ""],
            visibility: (p.visibility as ParticleVisibility) || "Private",
          })) as Particle[];
          set({ particles: fixed });
        }
      }
    } catch { /* ignore */ }
  },

  forgetMe: () => {
    try {
      localStorage.removeItem("aetherpulse_particles");
    } catch { /* ignore */ }
    set((s) => ({
      particles: s.particles.map((p) => ({ ...p, authorId: "anonymous", parentAuthors: p.parentAuthors.map(() => "anonymous") })),
      missions: [],
      selectedId: null,
      lastMessage: "Forgotten. Author set to Anonymous.",
    }));
  },

  nextParticle: (id?: string) => {
    const { particles } = get();
    if (particles.length === 0) return;
    const currentId = id || get().selectedId;
    const idx = particles.findIndex((p) => p.id === currentId);
    const next = particles[(idx + 1) % particles.length];
    set({ selectedId: next.id, lastMessage: `Selected: ${next.title}` });
  },

  keepParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      particles: s.particles.map((p) => (p.id === targetId ? { ...p, mass: p.mass + 1, energy: p.energy + 10 } : p)),
      missions: [...s.missions, { id: `m-${Date.now()}`, title: s.particles.find((p) => p.id === targetId)?.title || "Idea", done: false }],
      lastMessage: "Kept! Mass +1, Energy +10",
    }));
  },

  doIt: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      missions: [...s.missions, { id: `m-${Date.now()}`, title: s.particles.find((p) => p.id === targetId)?.title || "Idea", done: false }],
      lastMessage: "DO IT! Created personal mission.",
    }));
  },

  improveParticle: (id: string, newText?: string) => {
    const p = get().particles.find((x) => x.id === id);
    if (!p) return;
    const improvedText = (newText || p.content).trim();
    const child: Particle = {
      ...p,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: improvedText.slice(0, 200),
      title: improvedText.slice(0, 200),
      content: improvedText,
      description: improvedText,
      version: p.version + 1,
      keywords: keywordsFrom(improvedText),
      parentIds: [p.id],
      parentAuthors: [p.authorId],
      energy: 100,
      noveltyScore: Math.min(1, (p.noveltyScore || 0.5) + 0.1),
      history: [...(p.history || []), improvedText],
    };
    set((s) => ({ particles: [...s.particles, child], selectedId: child.id, lastMessage: `Improved! Created v${child.version}.` }));
  },

  publishParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      particles: s.particles.map((p) =>
        p.id === targetId ? { ...p, visibility: "Public" as const } : p
      ),
      lastMessage: "Published! Your idea is now Public.",
    }));
    try {
      localStorage.setItem("aetherpulse_particles", JSON.stringify(get().particles));
    } catch { /* ignore */ }
  },

  hideParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      particles: s.particles.map((p) =>
        p.id === targetId ? { ...p, visibility: "Hidden" as const } : p
      ),
      lastMessage: "Hidden! Removed from public discovery.",
    }));
  },

  forkGalaxy: (galaxyId?: string) => {
    const g = get().galaxies.find((x) => x.id === galaxyId);
    if (!g) {
      set({ lastMessage: "No galaxy selected to fork." });
      return;
    }
    const copy: Galaxy = { ...g, id: `fork-${Date.now()}`, name: `${g.name} (Private Copy)`, label: `${g.label || g.name} (Private Copy)`, brightness: g.brightness ?? 1, status: g.status || "active" };
    set((s) => ({ galaxies: [...s.galaxies, copy], lastMessage: `Forked ${g.name} to Private.` }));
  },
}));
