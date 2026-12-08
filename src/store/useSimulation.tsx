// src/store/useSimulation.tsx — imports Particle/Galaxy from physics/types.ts
"use client";

import { create } from "zustand";
import type { Particle, Galaxy, Mission, ParticleVisibility } from "@/lib/physics/types";
import { createParticle, normalizeParticle, stepPhysics as engineStep } from "@/lib/physics/engine";

export type { Particle, Galaxy, Mission, ParticleVisibility } from "@/lib/physics/types";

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
    if (!text.trim() && !(description || "").trim()) return;
    const particle = createParticle(text, description);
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
      particles: s.particles.map((p) => (p.id === id ? normalizeParticle({ ...p, ...patch, history: [...p.history, p.content] }) : p)),
    })),

  setGalaxies: (galaxies: Galaxy[]) => {
    const fixed = galaxies.map((g) => ({
      ...g,
      label: g.label || g.name || g.id,
      brightness: typeof g.brightness === "number" ? g.brightness : 1,
      status: g.status || "Private",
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
          particles: s.particles.map((p) => (p.id === selectedId ? { ...p, size: width, radius: width } : p)),
        }));
      } else {
        set({ canvasWidth: width });
      }
    }
  },

  setIsRunning: (running: boolean) => set({ isRunning: running }),

  toggleRunning: () => set((s) => ({ isRunning: !s.isRunning, lastMessage: s.isRunning ? "Paused." : "Running." })),

  stepPhysics: (dt?: number) => {
    const { particles, canvasWidth, canvasHeight, isRunning } = get();
    const step = typeof dt === "number" && dt > 0 ? Math.min(dt, 0.05) : 1;
    set({ particles: engineStep(particles, step, canvasWidth, canvasHeight, isRunning) });
  },

  loadFromStorage: () => {
    try {
      const raw = localStorage.getItem("aetherpulse_particles");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Particle>[];
        if (Array.isArray(parsed)) set({ particles: parsed.map(normalizeParticle) });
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
      missions: [...s.missions, { id: `m-${Date.now()}`, particleId: targetId, title: s.particles.find((p) => p.id === targetId)?.title || "Idea", done: false }],
      lastMessage: "Kept! Mass +1, Energy +10",
    }));
  },

  doIt: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      missions: [...s.missions, { id: `m-${Date.now()}`, particleId: targetId, title: s.particles.find((p) => p.id === targetId)?.title || "Idea", done: false }],
      lastMessage: "DO IT! Created personal mission.",
    }));
  },

  improveParticle: (id: string, newText?: string) => {
    const p = get().particles.find((x) => x.id === id);
    if (!p) return;
    const improvedText = (newText || p.content).trim();
    const now = Date.now();
    const child: Particle = {
      ...p,
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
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
      bornAt: now,
      createdAt: now,
    };
    set((s) => ({ particles: [...s.particles, child], selectedId: child.id, lastMessage: `Improved! Created v${child.version}.` }));
  },

  publishParticle: (id?: string) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    set((s) => ({
      particles: s.particles.map((p) => (p.id === targetId ? { ...p, visibility: "Public" as const } : p)),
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
      particles: s.particles.map((p) => (p.id === targetId ? { ...p, visibility: "Hidden" as const } : p)),
      lastMessage: "Hidden! Removed from public discovery.",
    }));
  },

  forkGalaxy: (galaxyId?: string) => {
    const g = get().galaxies.find((x) => x.id === galaxyId);
    if (!g) {
      set({ lastMessage: "No galaxy selected to fork." });
      return;
    }
    const copy: Galaxy = { ...g, id: `fork-${Date.now()}`, name: `${g.name} (Private Copy)`, label: `${g.label || g.name} (Private Copy)`, brightness: g.brightness ?? 1, status: g.status || "Private" };
    set((s) => ({ galaxies: [...s.galaxies, copy], lastMessage: `Forked ${g.name} to Private.` }));
  },
}));
