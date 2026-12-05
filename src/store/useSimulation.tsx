// src/store/useSimulation.tsx — Particle Simulation Store
"use client";

import { create } from "zustand";

export type Particle = {
  id: string;
  text: string;
  description: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
};

type SimulationState = {
  particles: Particle[];
  addParticle: (text: string, description?: string) => void;
  removeParticle: (id: string) => void;
  clearParticles: () => void;
  updateParticle: (id: string, patch: Partial<Particle>) => void;
};

const COLORS = ["#a78bfa", "#f472b6", "#fb923c", "#34d399", "#60a5fa", "#facc15"];

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export const useSimulation = create<SimulationState>((set) => ({
  particles: [],

  addParticle: (text: string, description?: string) => {
    const cleanText = text.trim().slice(0, 200);
    const cleanDesc = (description || "").trim().slice(0, 2000);
    if (!cleanText && !cleanDesc) return;

    const particle: Particle = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      description: cleanDesc,
      x: 100 + Math.random() * 600,
      y: 100 + Math.random() * 300,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      color: randomColor(),
      size: 14 + Math.random() * 10,
    };

    set((s) => ({ particles: [...s.particles, particle] }));
  },

  removeParticle: (id: string) =>
    set((s) => ({ particles: s.particles.filter((p) => p.id !== id) })),

  clearParticles: () => set({ particles: [] }),

  updateParticle: (id: string, patch: Partial<Particle>) =>
    set((s) => ({
      particles: s.particles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),
}));
