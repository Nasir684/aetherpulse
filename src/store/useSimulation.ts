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
          charge: Math.random() * 2 - 1,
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

      // --- PRODUCTION RULES v0.1 ---
      const count = get().particles.length;

      // 1. DYNAMIC THRESHOLD: harder to birth when crowded
      // 10 particles = 2.0, 30 = 3.6, 50 = 5.2, 70 = 6.8
      const dynamicThreshold = 1.2 + count * 0.08;

      // 2. DYNAMIC COOLDOWN
      const cooldown = count < 20 ? 2500 : count < 40 ? 5000 : 8000;

      // 3. SOFT MAX: 80 particles
      if (count >= 80) return;

      for (const { a, b, energy } of collisions) {
        if (energy < dynamicThreshold) continue;
        if (Date.now() - get().lastCollisionAt < cooldown) break;

        // Lock cooldown immediately
        set((s) => {
          s.lastCollisionAt = Date.now();
        });

        synthesizeIdea(a, b)
          .then((result) => {
            // 4. NOVELTY FILTER: Reject boring ideas
            if (result.noveltyScore < 0.6) {
              set((s) => {
                s.lastMessage = `Collision too similar — no new idea`;
              });
              return;
            }

            set((s) => {
              if (s.particles.length >= 80) return;

              const child: Particle = {
                id: uuid(),
                title: result.title,
                content: result.content,
                mass: (a.mass + b.mass) / 2 + 0.8,
                charge: (a.charge + b.charge) / 2 + (Math.random() - 0.5) * 0.4,
                x: (a.x + b.x) / 2 + (Math.random() - 0.5) * 24,
                y: (a.y + b.y) / 2 + (Math.random() - 0.5) * 24,
                vx: (a.vx + b.vx) * 0.5,
                vy: (a.vy + b.vy) * 0.5,
                radius: 12 + Math.random() * 8,
                color: result.noveltyScore > 0.85 ? "#f472b6" : "#fbbf24",
                // PINK = breakthrough (>85%), GOLD = normal new idea
                bornAt: Date.now(),
                parentIds: [a.id, b.id],
                noveltyScore: result.noveltyScore,
              };

              s.particles.push(child);
              s.lastMessage = `✦ New idea born: "${child.title}" (novelty ${(
                result.noveltyScore * 100
              ).toFixed(0)}%)`;
              saveState(s.particles);
            });
          })
          .catch(() => {
            // Fallback only if AI fails AND universe is still small
            if (get().particles.length > 40) return;
            set((s) => {
              const child: Particle = {
                id: uuid(),
                title: `${a.title} × ${b.title}`,
                content: `What if ${a.title} and ${b.title} combined?`,
                mass: 2,
                charge: 0,
                x: (a.x + b.x) / 2,
                y: (a.y + b.y) / 2,
                vx: 0.5,
                vy: -0.5,
                radius: 12,
                color: "#fbbf24",
                bornAt: Date.now(),
                parentIds: [a.id, b.id],
                noveltyScore: 0.65,
              };
              s.particles.push(child);
              s.lastMessage = `✦ New idea born: "${child.title}"`;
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
