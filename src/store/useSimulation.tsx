// src/store/useSimulation.tsx — Particle Simulation Store
"use client";

import { create } from "zustand";

export type Particle = {
  id: string;
  text: string;
  title: string;
  content: string;
  description: string;
  visibility: "Private" | "Public";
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
  category: string;
  emoji: string;
  description: string;
  stars: string[];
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
  addParticle: (text: string, description?: string) => void;
  removeParticle: (id: string) => void;
  clearParticles: () => void;
  updateParticle: (id: string, patch: Partial<Particle>) => void;
  setGalaxies: (galaxies: Galaxy[]) => void;
  setSelectedId: (id: string | null) => void;
  setLastMessage: (msg: string) => void;
  loadFromStorage: () => void;
  forgetMe: () => void;
  nextParticle: () => void;
  keepParticle: (id?: string) => void;
  doIt: (id?: string) => void;
  improveParticle: (id?: string) => void;
  publishParticle: (id?: string) => void;
};

const COLORS = ["#a78bfa", "#f472b6", "#fb923c", "#34d399", "#60a5fa", "#facc15"];

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export const useSimulation = create<SimulationState>((set, get) => ({
  particles: [],
  galaxies: [],
  missions: [],
  selectedId: null,
  lastMessage: "",

  addParticle: (text: string, description?: string) => {
    const cleanText = text.trim().slice(0, 200);
    const cleanDesc = (description || "").trim().slice(0, 2000);
    if (!cleanText && !cleanDesc) return;

    const particle: Particle = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      title: cleanText,
      content: cleanDesc,
      description: cleanDesc,
      visibility: "Public",
      x: 100 + Math.random() * 600,
      y: 100 + Math.random() * 300,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      color: randomColor(),
      size: 14 + Math.random() * 10,
    };

    set((s) => ({ particles: [...s.particles, particle] }));
    try {
      localStorage.setItem("aetherpulse_particles", JSON.stringify(get().particles));
    } catch { /* ignore */ }
  },

  removeParticle: (id: string) =>
    set((s) => ({ particles: s.particles.filter((p) => p.id !== id) })),

  clearParticles: () => set({ particles: [] }),

  updateParticle: (id: string, patch: Partial<Particle>) =>
    set((s) => ({
      particles: s.particles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),

  setGalaxies: (galaxies: Galaxy[]) => set({ galaxies }),

  setSelectedId: (id: string | null) => set({ selectedId: id }),

  setLastMessage: (msg: string) => set({ lastMessage: msg }),

  loadFromStorage: () => {
    try {
      const raw = localStorage.getItem("aetherpulse_particles");
      if (raw) {
        const parsed = JSON.parse(raw) as Particle[];
        if (Array.isArray(parsed)) set({ particles: parsed });
      }
    } catch { /* ignore */ }
  },

  forgetMe: () => {
    try {
      localStorage.removeItem("aetherpulse_particles");
    } catch { /* ignore */ }
    set({ particles: [], missions: [], selectedId: null, lastMessage: "" });
  },

  nextParticle: () => {
    const { particles, selectedId } = get();
    if (particles.length === 0) return;
    const idx = particles.findIndex((p) => p.id === selectedId);
    const next = particles[(idx + 1) % particles.length];
    set({ selectedId: next.id, lastMessage: `Selected: ${next.title}` });
  },

  keepParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set({ lastMessage: "Kept! Added to your missions." });
    set((s) => ({
      missions: [...s.missions, { id: `m-${Date.now()}`, title: s.particles.find((p) => p.id === targetId)?.title || "Idea", done: false }],
    }));
  },

  doIt: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set({ lastMessage: "Let's do it! Starting this idea." });
  },

  improveParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    const p = get().particles.find((x) => x.id === targetId);
    if (!p) return;
    set((s) => ({
      particles: s.particles.map((x) =>
        x.id === targetId
          ? { ...x, description: `${x.description}\nImproved: Make it simpler, cheaper, and testable in 1 week.` }
          : x
      ),
      lastMessage: "Improved! Added a simpler next step.",
    }));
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
}));
