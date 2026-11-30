"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import { Particle } from "@/types";
import { PhysicsEngine } from "@/lib/physics/engine";
import { synthesizeIdea } from "@/lib/ai/synthesize";
import { saveState, loadState, clearState } from "@/lib/storage";

const engine = new PhysicsEngine();

const COLORS = [
  "#38bdf8", "#818cf8", "#c084fc", "#f472b6",
  "#34d399", "#fbbf24", "#f87171", "#22d3ee",
];

interface SimulationStore {
  particles: Particle[];
  isRunning: boolean;
  selectedId: string | null;
  width: number;
  height: number;
  lastMessage: string | null;
  lastCollisionAt: number;

  // Actions
  setSize: (w: number, h: number) => void;
  addParticle: (title: string, content?: string) => void;
  toggleRunning: () => void;
  reset: () => void;
  selectParticle: (id: string | null) => void;
  tick: (time: number) => void;
  loadFromStorage: () => void;
  clearAll: () => void;
}

export const useSimulation = create<SimulationStore>()(
  immer((set, get) => ({
    particles: [],
    isRunning: true,
    selectedId: null,
    width: 800,
    height: 600,
    lastMessage: null,
    lastCollisionAt: 0,

    setSize: (w, h) =>
      set((s) => {
        s.width = w;
        s.height = h;
      }),

    addParticle: (title, content = "") =>
      set((s) => {
        const id = uuid();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.3 + Math.random() * 0.8;

        const particle: Particle = {
          id,
          title: title.trim() || "Untitled Idea",
          content: content.trim() || title.trim(),
          mass: 1.5 + Math.random() * 3.5,
          charge: Math.random() * 2 - 1, // -1 to +1
          x: s.width * 0.3 + Math.random() * s.width * 0.4,
          y: s.height * 0.3 + Math.random() * s.height * 0.4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 10 + Math.random() * 10,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          bornAt: Date.now(),
          parentIds: [],
        };

        s.particles.push(particle);
        s.lastMessage = `New particle born: "${particle.title}"`;
        saveState(s.particles);
      }),

    toggleRunning: () =>
      set((s) => {
        s.isRunning = !s.isRunning;
        if (s.isRunning) engine.reset();
      }),

    reset: () =>
      set((s) => {
        // Keep particles but reset velocities and lightly scatter
        s.particles.forEach((p) => {
          p.vx = (Math.random() - 0.5) * 1.2;
          p.vy = (Math.random() - 0.5) * 1.2;
        });
        engine.reset();
        s.lastMessage = "Velocities reset";
      }),

    selectParticle: (id) =>
      set((s) => {
        s.selectedId = id;
      }),

    tick: (time) => {
      const state = get();
      if (!state.isRunning || state.particles.length === 0) return;

      const { collisions } = engine.step(
        state.particles,
        state.width,
        state.height,
        time
      );

      // Handle high-energy collisions → birth new ideas
      for (const { a, b, energy } of collisions) {
        if (energy < 4.5) continue; // threshold
        if (Date.now() - get().lastCollisionAt < 2500) continue;

        // Prevent too many children
        if (state.particles.length >= 55) continue;

        // Async synthesis
        synthesizeIdea(a, b).then((result) => {
          set((s) => {
            const child: Particle = {
              id: uuid(),
              title: result.title,
              content: result.content,
              mass: (a.mass + b.mass) / 2 + 0.8,
              charge: (a.charge + b.charge) / 2 + (Math.random() - 0.5) * 0.4,
              x: (a.x + b.x) / 2,
              y: (a.y + b.y) / 2,
              vx: (a.vx + b.vx) * 0.3,
              vy: (a.vy + b.vy) * 0.3,
              radius: 12 + Math.random() * 8,
              color: COLORS[Math.floor(Math.random() * COLORS.length)],
              bornAt: Date.now(),
              parentIds: [a.id, b.id],
              noveltyScore: result.noveltyScore,
            };

            s.particles.push(child);
            s.lastMessage = `✦ New idea born: "${child.title}" (novelty ${(result.noveltyScore * 100).toFixed(0)}%)`;
            s.lastCollisionAt = Date.now();
            saveState(s.particles);
          });
        });
      }

      // Persist occasionally
      if (Math.random() < 0.02) {
        saveState(get().particles);
      }
    },

    loadFromStorage: () => {
      const saved = loadState();
      if (saved && saved.length > 0) {
        set((s) => {
          s.particles = saved;
          s.lastMessage = `Restored ${saved.length} particles`;
        });
      }
    },

    clearAll: () =>
      set((s) => {
        s.particles = [];
        s.selectedId = null;
        s.lastMessage = "Universe cleared";
        clearState();
        engine.reset();
      }),
  }))
);
