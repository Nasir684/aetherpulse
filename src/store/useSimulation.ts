"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import { Particle, Galaxy, Mission, UserAction } from "@/types";
import { extractKeywords } from "@/lib/keywords";
import { offlineNext } from "@/lib/ai/synthesize";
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
  lastCollisionAt: number; // kept for compat, not used in MVP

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
  // old names kept as aliases so ControlPanel doesn't break
  reset: () => void;
}

function getGalaxyLabel(count: number): Galaxy["label"] {
  if (count === 1) return "Stub";
  if (count < 3) return "Proto";
  return "Active";
}

export const useSimulation = create<SimulationStore>()(
  immer((set, get) => ({
    particles: [],
    galaxies: [],
    missions: [],
    actions: [],
    rejectedDirections: [],
    nextCount: 0,
    isRunning: true, // in MVP: means canvas rendering on, NOT physics simulation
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
        const keywords = extractKeywords(text);
        const id = uuid();
        const now = Date.now();

        // Find or create galaxy — simple MVP: match by keywords, no physics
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
          title: title.trim() || "Untitled Idea",
          content: text,
          text,
          keywords,
          language: "en",
          authorId: "me",
          parentIds: [],
          parentAuthors: [],
          galaxyId: galaxy.id,
          borderLinks: [],
          mass: 1, // v1.8: always starts at 1
          energy: 1,
          position: {
            x: s.width * 0.3 + Math.random() * s.width * 0.4,
            y: s.height * 0.3 + Math.random() * s.height * 0.4,
          },
          x: s.width * 0.3 + Math.random() * s.width * 0.4,
          y: s.height * 0.3 + Math.random() * s.height * 0.4,
          vx: 0, // v1.8: stationary, no physics
          vy: 0,
          radius: 12,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          bornAt: now,
          createdAt: now,
          visibility: "Private", // v1.8: PRIVATE BY DEFAULT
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

      // v1.8: NEXT records action + rejected direction, NO auto AI
      // For MVP, use offline template only. AI only if you add consent modal later.
      const rejected = parent.text;
      const childText = offlineNext(parent.text, get().rejectedDirections[get().rejectedDirections.length - 1] ?? "");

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

      // Create child from parent + offline template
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
        p.mass += 1; // v1.8: exactly +1
        p.energy = 1;
        s.actions.push({ userId: "me", particleId, action: "KEEP", timestamp: Date.now() });
        s.lastMessage = `KEPT: "${p.title}" (mass ${p.mass})`;
        get().persist();
      }),

    doIt: (particleId) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        // v1.8: DO IT = personal Mission ONLY. No booking, no payment.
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
        // v1.8: IMPROVE creates child, keeps original as parent/version
        const id = uuid();
        const now = Date.now();
        const child: Particle = {
          ...p,
          id,
          title: newText.slice(0, 80),
          content: newText,
          text: newText,
          keywords: extractKeywords(newText),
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
        // v1.8: only after explicit PUBLISH click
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
        const idMap = new Map<string, string>();
        copies.forEach((p) => {
          const newId = uuid();
          idMap.set(p.id, newId);
          s.particles.push({
            ...p,
            id: newId,
            galaxyId: newGalaxyId,
            visibility: "Private",
            parentAuthors: [...p.parentAuthors, p.authorId],
          });
        });
        s.galaxies.push({
          ...g,
          id: newGalaxyId,
          name: `${g.name} (fork)`,
          status: "Private",
          founderId: "me",
          particleCount: copies.length,
        });
        s.actions.push({ userId: "me", particleId: copies[0]?.id ?? "", action: "FORK", timestamp: Date.now() });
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
