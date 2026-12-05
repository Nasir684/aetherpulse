"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import { Particle, Galaxy, Mission, UserAction } from "@/types";
import { extractKeywords } from "@/lib/keywords";
import { offlineNext } from "@/lib/synthesize";
import { saveState, loadState, clearState } from "@/lib/storage";

const COLORS = [
  "#38bdf8", "#818cf8", "#c084fc", "#f472b6",
  "#34d399", "#fbbf24", "#f87171", "#22d3ee",
];

interface SimulationStore {
  particles: Particle[];
  galaxies: Galaxy[];
  missions: Mission[];
  actions: UserAction[];
  rejectedDirections: string[];
  nextCount: number;
  isRunning: boolean;
  selectedId: string | null;
  width: number;
  height: number;
  lastMessage: string | null;
  lastCollisionAt: number;

  setSize: (w: number, h: number) => void;
  addParticle: (title: string, content?: string) => void;
  nextParticle: (parentId: string) => Promise<void>;
  keepParticle: (particleId: string) => void;
  doIt: (particleId: string) => void;
  improveParticle: (particleId: string, newText: string) => void;
  publishParticle: (particleId: string) => void;
  hideParticle: (particleId: string) => void;
  forkGalaxy: (galaxyId: string) => void;
  forgetMe: () => void;
  selectParticle: (id: string | null) => void;
  toggleRunning: () => void;
  resetVelocities: () => void;
  loadFromStorage: () => void;
  persist: () => void;
  clearAll: () => void;
  reset: () => void;
}

function getGalaxyLabel(count: number): Galaxy["label"] {
  if (count === 1) return "Stub";
  if (count < 3) return "Proto";
  return "Active";
}

// FIX: Old code generated x/y TWICE with two Math.random() calls — position.x !== x.
// Canvas used one, physics used the other, so particles teleported on first frame.
// Now one spawn point, shared by both.
function spawnPoint(w: number, h: number) {
  return {
    x: w * 0.3 + Math.random() * w * 0.4,
    y: h * 0.3 + Math.random() * h * 0.4,
  };
}

export const useSimulation = create<SimulationStore>()(
  immer((set, get) => ({
    particles: [],
    galaxies: [],
    missions: [],
    actions: [],
    rejectedDirections: [],
    nextCount: 0,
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

    persist: () => {
      const s = get();
      saveState({
        particles: s.particles,
        galaxies: s.galaxies,
        missions: s.missions,
        actions: s.actions,
        rejectedDirections: s.rejectedDirections,
      });
    },

    addParticle: (title, content = "") =>
      set((s) => {
        const text = (content.trim() || title.trim()).slice(0, 2000);
        if (!text) return; // FIX: Old code created "Untitled Idea" particles from empty input
        const keywords = extractKeywords(text);
        const id = uuid();
        const now = Date.now();
        const spawn = spawnPoint(s.width, s.height);

        let galaxy = s.galaxies.find((g) =>
          g.topKeywords.some((k) => keywords.includes(k))
        );

        if (!galaxy) {
          galaxy = {
            id: uuid(),
            name: keywords.slice(0, 3).join(" + ") || "Untitled Galaxy",
            topKeywords: keywords.slice(0, 5),
            particleCount: 0,
            mass: 0,
            position: { x: s.width / 2, y: s.height / 2 },
            brightness: 0.5,
            status: "Private",
            label: "Stub",
            founderId: "me",
            isService: false,
          };
          s.galaxies.push(galaxy);
        }

        const particle: Particle = {
          id,
          title: title.trim().slice(0, 80) || "Untitled Idea",
          content: text,
          text,
          keywords,
          language: "en",
          authorId: "me",
          parentIds: [],
          parentAuthors: [],
          galaxyId: galaxy.id,
          borderLinks: [],
          mass: 1,
          energy: 1,
          position: { ...spawn },
          x: spawn.x,
          y: spawn.y,
          vx: 0,
          vy: 0,
          radius: 12,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          bornAt: now,
          createdAt: now,
          visibility: "Private",
          version: 1,
          history: [],
        };

        s.particles.push(particle);
        galaxy.particleCount += 1;
        galaxy.mass += 1;
        galaxy.label = getGalaxyLabel(galaxy.particleCount);
        galaxy.brightness = Math.min(1, 0.3 + galaxy.mass / 20);
        s.lastMessage = `New private idea saved: "${particle.title}"`;
        s.selectedId = id;
        get().persist();
      }),

    nextParticle: async (parentId) => {
      const parent = get().particles.find((p) => p.id === parentId);
      if (!parent) return;
      // FIX: Old code used parent.text only — empty if particle stored in content. Use content || text.
      const parentText = parent.content || parent.text || parent.title || "";
      const rejected = parentText;
      const lastRejected = get().rejectedDirections[get().rejectedDirections.length - 1] ?? "";
      const childText = offlineNext(parentText, lastRejected);
      set((s) => {
        s.nextCount += 1;
        s.rejectedDirections.push(rejected);
        s.actions.push({
          userId: "me",
          particleId: parentId,
          action: "NEXT",
          timestamp: Date.now(),
        });
      });
      if (!childText) return;
      set((s) => {
        const id = uuid();
        const now = Date.now();
        const keywords = extractKeywords(childText);
        const galaxy = s.galaxies.find((g) => g.id === parent.galaxyId);
        const child: Particle = {
          id,
          title: childText.slice(0, 80),
          content: childText,
          text: childText,
          keywords,
          language: parent.language,
          authorId: "me",
          parentIds: [parent.id],
          parentAuthors: [parent.authorId],
          galaxyId: parent.galaxyId,
          borderLinks: [],
          mass: 1,
          energy: 1,
          position: { x: parent.x + 30, y: parent.y + 30 },
          x: parent.x + 30,
          y: parent.y + 30,
          vx: 0,
          vy: 0,
          radius: 12,
          color: "#fbbf24",
          bornAt: now,
          createdAt: now,
          visibility: "Private",
          version: 1,
          history: [],
        };
        s.particles.push(child);
        if (galaxy) {
          galaxy.particleCount += 1;
          galaxy.mass += 1;
          galaxy.label = getGalaxyLabel(galaxy.particleCount);
        }
        s.lastMessage = `NEXT → New direction: "${child.title}"`;
        s.selectedId = id;
        get().persist();
      });
    },

    keepParticle: (particleId) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.mass += 1;
        p.energy = 1;
        s.actions.push({ userId: "me", particleId, action: "KEEP", timestamp: Date.now() });
        s.lastMessage = `KEPT: "${p.title}" (mass ${p.mass})`;
        get().persist();
      }),

    doIt: (particleId) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        s.missions.push({
          id: uuid(),
          particleId,
          title: p.title,
          steps: [`Break "${p.title}" into smallest test`, "Do the smallest test", "Record what happened"],
          checklist: [false, false, false],
          deadline: null,
          createdAt: Date.now(),
        });
        s.actions.push({ userId: "me", particleId, action: "DO_IT", timestamp: Date.now() });
        s.lastMessage = `DO IT → Mission created: "${p.title}"`;
        get().persist();
      }),

    improveParticle: (particleId, newText) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        const clean = newText.trim();
        if (!clean) return; // FIX: Old code created empty improved version
        const id = uuid();
        const now = Date.now();
        const child: Particle = {
          ...p,
          id,
          title: clean.slice(0, 80),
          content: clean,
          text: clean,
          keywords: extractKeywords(clean),
          parentIds: [p.id],
          parentAuthors: [p.authorId],
          version: p.version + 1,
          history: [...p.history, p.content],
          bornAt: now,
          createdAt: now,
          mass: 1,
        };
        s.particles.push(child);
        s.actions.push({ userId: "me", particleId, action: "IMPROVE", timestamp: Date.now() });
        s.lastMessage = `Improved: "${p.title}" → new version`;
        s.selectedId = id;
        get().persist();
      }),

    publishParticle: (particleId) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.visibility = "Public";
        const g = s.galaxies.find((x) => x.id === p.galaxyId);
        if (g) g.status = "Public";
        s.actions.push({ userId: "me", particleId, action: "PUBLISH", timestamp: Date.now() });
        s.lastMessage = `Published: "${p.title}" — now Public`;
        get().persist();
      }),

    hideParticle: (particleId) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.visibility = "Hidden";
        s.lastMessage = `Public copy hidden. Public discovery removed.`;
        get().persist();
      }),

    forkGalaxy: (galaxyId) =>
      set((s) => {
        const g = s.galaxies.find((x) => x.id === galaxyId);
        if (!g) return;
        const newGalaxyId = uuid();
        const copies = s.particles.filter((p) => p.galaxyId === galaxyId);
        // FIX: Old code pushed copies while iterating + used copies[0]?.id for action.
        // If galaxy had 0 particles, action logged empty particleId.
        // Now builds copies first, then pushes.
        const newParticles = copies.map((p) => ({
          ...p,
          id: uuid(),
          galaxyId: newGalaxyId,
          visibility: "Private" as const,
          parentAuthors: [...p.parentAuthors, p.authorId],
          // FIX: Old fork kept old position — forked particles stacked on top of originals.
          position: { x: p.x + 40, y: p.y + 40 },
          x: p.x + 40,
          y: p.y + 40,
        }));
        s.particles.push(...newParticles);
        s.galaxies.push({
          ...g,
          id: newGalaxyId,
          name: `${g.name} (fork)`,
          status: "Private",
          founderId: "me",
          particleCount: copies.length,
        });
        s.actions.push({ userId: "me", particleId: newParticles[0]?.id ?? "", action: "FORK", timestamp: Date.now() });
        s.lastMessage = `Forked galaxy: "${g.name}" to Private`;
        get().persist();
      }),

    forgetMe: () =>
      set((s) => {
        s.actions = [];
        s.rejectedDirections = [];
        s.nextCount = 0;
        s.particles.forEach((p) => { p.authorId = "Anonymous"; });
        s.lastMessage = "Forget Me — local actions cleared, author anonymized";
        get().persist();
      }),

    selectParticle: (id) =>
      set((s) => { s.selectedId = id; }),

    toggleRunning: () =>
      set((s) => { s.isRunning = !s.isRunning; }),

    resetVelocities: () =>
      set((s) => {
        s.particles.forEach((p) => { p.vx = 0; p.vy = 0; });
        s.lastMessage = "Velocities reset (MVP: particles are stationary)";
      }),

    reset: () => { get().resetVelocities(); },

    loadFromStorage: () => {
      const saved = loadState();
      if (!saved) return;
      set((s) => {
        s.particles = saved.particles ?? [];
        s.galaxies = saved.galaxies ?? [];
        s.missions = saved.missions ?? [];
        s.actions = saved.actions ?? [];
        s.rejectedDirections = saved.rejectedDirections ?? [];
        s.lastMessage = `Restored ${s.particles.length} particles`;
      });
    },

    clearAll: () =>
      set((s) => {
        s.particles = [];
        s.galaxies = [];
        s.missions = [];
        s.actions = [];
        s.rejectedDirections = [];
        s.selectedId = null;
        s.lastMessage = "Private workspace cleared";
        clearState();
      }),
  }))
);
