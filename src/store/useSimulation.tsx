"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import { Particle, Galaxy, Mission, UserAction } from "@/types";
import { extractKeywords } from "@/lib/keywords";
import { offlineNext } from "@/lib/synthesize";
import { saveState, loadState, clearState } from "@/lib/storage";
import { computeForces, applyForces, handleBoundaries } from "@/lib/physics/forces";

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
  addParticle: (text: string) => void;
  stepPhysics: (dt: number) => void;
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

function spawnPoint(w: number, h: number) {
  return {
    x: w * 0.3 + Math.random() * w * 0.4,
    y: h * 0.3 + Math.random() * h * 0.4,
  };
}

function bumpGalaxy(galaxy: Galaxy | undefined) {
  if (!galaxy) return;
  galaxy.particleCount += 1;
  galaxy.mass += 1;
  galaxy.label = getGalaxyLabel(galaxy.particleCount);
  galaxy.brightness = Math.min(1, 0.3 + galaxy.mass / 20);
}

// Migration: old saves have text/title/position. Canonical is content + x/y.
function migrateParticle(p: any): Particle {
  const { text, title, position, ...rest } = p;
  return {
    ...rest,
    content: p.content ?? text ?? title ?? "",
    x: p.x ?? position?.x ?? 400,
    y: p.y ?? position?.y ?? 300,
    vx: Number.isFinite(p.vx) ? p.vx : 0,
    vy: Number.isFinite(p.vy) ? p.vy : 0,
    radius: p.radius ?? 12,
    mass: p.mass && p.mass > 0 ? p.mass : 1,
    keywords: Array.isArray(p.keywords) ? p.keywords : [],
    parentIds: Array.isArray(p.parentIds) ? p.parentIds : [],
    parentAuthors: Array.isArray(p.parentAuthors) ? p.parentAuthors : [],
    history: Array.isArray(p.history) ? p.history : [],
    borderLinks: Array.isArray(p.borderLinks) ? p.borderLinks : [],
  } as Particle;
}

function migrateGalaxy(g: any): Galaxy {
  const { position, ...rest } = g;
  return {
    ...rest,
    position: position ?? { x: 400, y: 300 },
    particleCount: g.particleCount ?? 0,
    mass: g.mass ?? 0,
    topKeywords: Array.isArray(g.topKeywords) ? g.topKeywords : [],
  } as Galaxy;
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

    // Physics is visual only. Delegates to forces.ts — single source of truth.
    stepPhysics: (dt) =>
      set((s) => {
        if (s.particles.length < 2) return;
        const forces = computeForces(s.particles as any);
        applyForces(s.particles as any, forces, dt);
        handleBoundaries(s.particles as any, s.width, s.height);
      }),

    addParticle: (text) => {
      const clean = text.trim().slice(0, 2000);
      if (!clean) return;
      set((s) => {
        const keywords = extractKeywords(clean);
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
          content: clean,
          keywords,
          language: "en",
          authorId: "me",
          parentIds: [],
          parentAuthors: [],
          galaxyId: galaxy.id,
          borderLinks: [],
          mass: 1,
          energy: 1,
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
        } as Particle;

        s.particles.push(particle);
        bumpGalaxy(galaxy);
        s.lastMessage = `New private idea saved: "${clean.slice(0, 60)}"`;
        s.selectedId = id;
      });
      get().persist();
    },

    // BIRTH #1: NEXT — parent -> 1 new child, new direction
    nextParticle: async (parentId) => {
      const parent = get().particles.find((p) => p.id === parentId);
      if (!parent) return;
      const parentText = parent.content || "";
      const childText = offlineNext(parentText, get().rejectedDirections);
      if (!childText || !childText.trim()) return;

      set((s) => {
        s.nextCount += 1;
        s.rejectedDirections.push(parentText);
        s.actions.push({
          userId: "me",
          particleId: parentId,
          action: "NEXT",
          timestamp: Date.now(),
        });

        const id = uuid();
        const now = Date.now();
        const keywords = extractKeywords(childText);
        const galaxy = s.galaxies.find((g) => g.id === parent.galaxyId);
        const child: Particle = {
          id,
          content: childText,
          keywords,
          language: parent.language,
          authorId: "me",
          parentIds: [parent.id],
          parentAuthors: [parent.authorId],
          galaxyId: parent.galaxyId,
          borderLinks: [],
          mass: 1,
          energy: 1,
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
        } as Particle;
        s.particles.push(child);
        bumpGalaxy(galaxy);
        s.lastMessage = `NEXT → New direction: "${childText.slice(0, 60)}"`;
        s.selectedId = id;
      });
      get().persist();
    },

    keepParticle: (particleId) => {
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.mass += 1;
        p.energy = 1;
        s.actions.push({ userId: "me", particleId, action: "KEEP", timestamp: Date.now() });
        s.lastMessage = `KEPT: "${p.content.slice(0, 60)}" (mass ${p.mass})`;
      });
      get().persist();
    },

    doIt: (particleId) => {
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        s.missions.push({
          id: uuid(),
          particleId,
          title: p.content.slice(0, 80),
          steps: [`Break "${p.content.slice(0, 60)}" into smallest test`, "Do the smallest test", "Record what happened"],
          checklist: [false, false, false],
          deadline: null,
          createdAt: Date.now(),
        });
        s.actions.push({ userId: "me", particleId, action: "DO_IT", timestamp: Date.now() });
        s.lastMessage = `DO IT → Mission created: "${p.content.slice(0, 60)}"`;
      });
      get().persist();
    },

    // BIRTH #2: IMPROVE — parent stays active, child is version+1
    improveParticle: (particleId, newText) => {
      const clean = newText.trim();
      if (!clean) return;
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        const id = uuid();
        const now = Date.now();
        const child: Particle = {
          ...p,
          id,
          content: clean,
          keywords: extractKeywords(clean),
          parentIds: [p.id],
          parentAuthors: [p.authorId],
          version: p.version + 1,
          history: [...p.history, p.content],
          bornAt: now,
          createdAt: now,
          mass: 1,
          x: p.x + 20,
          y: p.y + 20,
          vx: 0,
          vy: 0,
        };
        s.particles.push(child);
        bumpGalaxy(s.galaxies.find((g) => g.id === p.galaxyId));
        s.actions.push({ userId: "me", particleId, action: "IMPROVE", timestamp: Date.now() });
        s.lastMessage = `Improved: "${p.content.slice(0, 40)}" → new version`;
        s.selectedId = id;
      });
      get().persist();
    },

    publishParticle: (particleId) => {
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.visibility = "Public";
        const g = s.galaxies.find((x) => x.id === p.galaxyId);
        if (g) g.status = "Public";
        s.actions.push({ userId: "me", particleId, action: "PUBLISH", timestamp: Date.now() });
        s.lastMessage = `Published: "${p.content.slice(0, 60)}" — now Public`;
      });
      get().persist();
    },

    hideParticle: (particleId) => {
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        p.visibility = "Hidden";
        s.lastMessage = `Public copy hidden. Public discovery removed.`;
      });
      get().persist();
    },

    // BIRTH #3: FORK — galaxy -> new private galaxy, deep copy
    forkGalaxy: (galaxyId) => {
      const g = get().galaxies.find((x) => x.id === galaxyId);
      if (!g) return;
      const copies = get().particles.filter((p) => p.galaxyId === galaxyId);
      if (!copies.length) return;

      set((s) => {
        const newGalaxyId = uuid();
        const newParticles = copies.map((p) => ({
          ...p,
          id: uuid(),
          galaxyId: newGalaxyId,
          visibility: "Private" as const,
          keywords: [...p.keywords],
          parentIds: [...p.parentIds],
          parentAuthors: [...p.parentAuthors, p.authorId],
          history: [...p.history],
          borderLinks: p.borderLinks.map((b) => ({ ...b })),
          x: p.x + 40,
          y: p.y + 40,
          vx: 0,
          vy: 0,
        }));
        s.particles.push(...newParticles);
        s.galaxies.push({
          ...g,
          id: newGalaxyId,
          name: `${g.name} (fork)`,
          position: { x: g.position.x + 200, y: g.position.y + 200 },
          label: getGalaxyLabel(copies.length),
          status: "Private",
          founderId: "me",
          particleCount: copies.length,
          mass: copies.reduce((sum, p) => sum + p.mass, 0),
        });
        s.actions.push({ userId: "me", particleId: newParticles[0].id, action: "FORK", timestamp: Date.now() });
        s.lastMessage = `Forked galaxy: "${g.name}" to Private`;
      });
      get().persist();
    },

    forgetMe: () => {
      set((s) => {
        s.actions = [];
        s.rejectedDirections = [];
        s.nextCount = 0;
        s.particles.forEach((p) => { p.authorId = "Anonymous"; });
        s.lastMessage = "Forget Me — local actions cleared, author anonymized";
      });
      get().persist();
    },

    selectParticle: (id) =>
      set((s) => { s.selectedId = id; }),

    toggleRunning: () =>
      set((s) => { s.isRunning = !s.isRunning; }),

    resetVelocities: () =>
      set((s) => {
        s.particles.forEach((p) => { p.vx = 0; p.vy = 0; });
        s.lastMessage = "Velocities reset — particles paused in place";
      }),

    reset: () => { get().resetVelocities(); },

    loadFromStorage: () => {
      const saved = loadState();
      if (!saved) return;
      set((s) => {
        s.particles = (saved.particles ?? []).map(migrateParticle);
        s.galaxies = (saved.galaxies ?? []).map(migrateGalaxy);
        s.missions = saved.missions ?? [];
        s.actions = saved.actions ?? [];
        s.rejectedDirections = saved.rejectedDirections ?? [];
        s.lastMessage = `Restored ${s.particles.length} particles`;
      });
      get().persist();
    },

    clearAll: () => {
      set((s) => {
        s.particles = [];
        s.galaxies = [];
        s.missions = [];
        s.actions = [];
        s.rejectedDirections = [];
        s.selectedId = null;
        s.lastMessage = "Private workspace cleared";
      });
      clearState();
    },
  }))
);
