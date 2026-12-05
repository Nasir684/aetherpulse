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

// FIX #6 + #7: Migration — old saved data has text/title/position.
// Canonical is now ONLY: content + x/y. Run on load, never write old fields again.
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
  } as Particle;
}

function migrateGalaxy(g: any): Galaxy {
  const { position, ...rest } = g;
  return { ...rest, position: undefined } as Galaxy;
  // NOTE: Galaxy keeps position in types for now — canvas computes centre from members.
  // If you also collapse Galaxy, delete position here too. See note at bottom.
}

function similarity(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setB = new Set(b);
  const matches = a.filter((k) => setB.has(k)).length;
  return matches / Math.max(a.length, b.length);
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

    // FIX #1 + #5: Real physics step — v1.8 spec formula, visual only.
    // Force = (mass1 * mass2 * similarity) / max(distance, 10)^2, capped at 100.
    // Same-galaxy = attract if similar, repel if dissimilar. Different galaxy = weak repel.
    // Only called from ParticleCanvas rAF loop when isRunning === true.
    stepPhysics: (dt) =>
      set((s) => {
        const ps = s.particles;
        if (ps.length < 2) return;
        const dtClamped = Math.min(Math.max(dt, 0), 0.033);
        // Cap work: only 50 nearest in viewport in canvas, but physics on all is O(n^2).
        // MVP: if > 80 particles, only step first 80 by mass. Prevents jank.
        const active = ps.length > 80 ? [...ps].sort((a, b) => b.mass - a.mass).slice(0, 80) : ps;
        const activeIds = new Set(active.map((p) => p.id));

        for (let i = 0; i < active.length; i++) {
          for (let j = i + 1; j < active.length; j++) {
            const a = active[i];
            const b = active[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.max(Math.hypot(dx, dy), 10);
            const sim = similarity(a.keywords, b.keywords);
            const sameGalaxy = a.galaxyId === b.galaxyId;

            let force = 0;
            if (sameGalaxy) {
              // Attract if similar, repel if opposite — Law 3
              force = ((a.mass * b.mass * sim) / (dist * dist)) * 120;
              if (sim < 0.2) force = -30 / dist; // gentle repel for opposites
            } else {
              // Weak repulsion between galaxies so they don't collapse
              force = -20 / dist;
            }
            force = Math.max(-100, Math.min(100, force));

            const ux = dx / dist;
            const uy = dy / dist;
            const ax = (ux * force) / Math.max(a.mass, 1);
            const ay = (uy * force) / Math.max(a.mass, 1);
            const bx = (ux * force) / Math.max(b.mass, 1);
            const by = (uy * force) / Math.max(b.mass, 1);

            a.vx += ax * dtClamped * 60;
            a.vy += ay * dtClamped * 60;
            b.vx -= bx * dtClamped * 60;
            b.vy -= by * dtClamped * 60;
          }
        }

        for (const p of ps) {
          if (!activeIds.has(p.id)) continue;
          // Damping — keeps system stable, no perpetual motion
          p.vx *= 0.92;
          p.vy *= 0.92;
          // Clamp velocity
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 120) {
            p.vx = (p.vx / speed) * 120;
            p.vy = (p.vy / speed) * 120;
          }
          p.x += p.vx * dtClamped;
          p.y += p.vy * dtClamped;
          // Soft walls — keep inside canvas, no teleport
          const margin = p.radius + 10;
          if (p.x < margin) { p.x = margin; p.vx = Math.abs(p.vx) * 0.5; }
          if (p.x > s.width - margin) { p.x = s.width - margin; p.vx = -Math.abs(p.vx) * 0.5; }
          if (p.y < margin) { p.y = margin; p.vy = Math.abs(p.vy) * 0.5; }
          if (p.y > s.height - margin) { p.y = s.height - margin; p.vy = -Math.abs(p.vy) * 0.5; }
          if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
            p.x = s.width / 2; p.y = s.height / 2; p.vx = 0; p.vy = 0;
          }
        }
      }),

    // BREAKING CHANGE (intentional): addParticle(text) only.
    // Old call was addParticle(title, content) — that created the text/title duality.
    // Update callers: addParticle(inputValue)
    addParticle: (text) =>
      set((s) => {
        const clean = text.trim().slice(0, 2000);
        if (!clean) return;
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
        galaxy.particleCount += 1;
        galaxy.mass += 1;
        galaxy.label = getGalaxyLabel(galaxy.particleCount);
        galaxy.brightness = Math.min(1, 0.3 + galaxy.mass / 20);
        s.lastMessage = `New private idea saved: "${clean.slice(0, 60)}"`;
        s.selectedId = id;
        get().persist();
      }),

    nextParticle: async (parentId) => {
      const parent = get().particles.find((p) => p.id === parentId);
      if (!parent) return;
      const parentText = parent.content || "";
      const lastRejected = get().rejectedDirections[get().rejectedDirections.length - 1] ?? "";
      const childText = offlineNext(parentText, lastRejected);
      set((s) => {
        s.nextCount += 1;
        s.rejectedDirections.push(parentText);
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
        if (galaxy) {
          galaxy.particleCount += 1;
          galaxy.mass += 1;
          galaxy.label = getGalaxyLabel(galaxy.particleCount);
        }
        s.lastMessage = `NEXT → New direction: "${childText.slice(0, 60)}"`;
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
        s.lastMessage = `KEPT: "${p.content.slice(0, 60)}" (mass ${p.mass})`;
        get().persist();
      }),

    doIt: (particleId) =>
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
        get().persist();
      }),

    improveParticle: (particleId, newText) =>
      set((s) => {
        const p = s.particles.find((x) => x.id === particleId);
        if (!p) return;
        const clean = newText.trim();
        if (!clean) return;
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
        s.actions.push({ userId: "me", particleId, action: "IMPROVE", timestamp: Date.now() });
        s.lastMessage = `Improved: "${p.content.slice(0, 40)}" → new version`;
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
        s.lastMessage = `Published: "${p.content.slice(0, 60)}" — now Public`;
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
        const newParticles = copies.map((p) => ({
          ...p,
          id: uuid(),
          galaxyId: newGalaxyId,
          visibility: "Private" as const,
          parentAuthors: [...p.parentAuthors, p.authorId],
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
        s.lastMessage = "Velocities reset — particles paused in place";
      }),

    reset: () => { get().resetVelocities(); },

    loadFromStorage: () => {
      const saved = loadState();
      if (!saved) return;
      set((s) => {
        // FIX: Migrate old saves on load — drops text/title/position forever
        s.particles = (saved.particles ?? []).map(migrateParticle);
        s.galaxies = (saved.galaxies ?? []).map(migrateGalaxy);
        s.missions = saved.missions ?? [];
        s.actions = saved.actions ?? [];
        s.rejectedDirections = saved.rejectedDirections ?? [];
        s.lastMessage = `Restored ${s.particles.length} particles`;
      });
      // Re-save migrated shape immediately so old fields never come back
      get().persist();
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
