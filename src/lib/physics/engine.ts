// src/lib/physics/engine.ts — one step of simulation. Used by store.stepPhysics + ParticleCanvas.
import type { Particle } from "./types";
import { applyForces, keepInsideBounds } from "./forces";

export function stepPhysics(
  particles: Particle[],
  dt: number,
  width: number,
  height: number,
  isRunning: boolean
): Particle[] {
  if (!isRunning) return particles;
  const moved = applyForces(particles, dt);
  return moved.map((p) => keepInsideBounds(p, width, height));
}

export function createParticle(text: string, description?: string): Particle {
  const cleanText = text.trim().slice(0, 200);
  const cleanDesc = (description || "").trim().slice(0, 2000);
  const now = Date.now();
  const size = 14 + Math.random() * 10;
  const COLORS = ["#a78bfa", "#f472b6", "#fb923c", "#34d399", "#60a5fa", "#facc15"];
  const keywords = `${cleanText} ${cleanDesc}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2)
    .slice(0, 8);
  return {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    text: cleanText,
    title: cleanText,
    content: cleanDesc || cleanText,
    description: cleanDesc,
    visibility: "Private",
    galaxyId: "",
    mass: 1,
    version: 1,
    keywords,
    parentIds: [],
    parentAuthors: [],
    authorId: "anonymous",
    energy: 100,
    noveltyScore: 0.5,
    history: [cleanDesc || cleanText],
    bornAt: now,
    createdAt: now,
    x: 100 + Math.random() * 600,
    y: 100 + Math.random() * 300,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    radius: size,
    size,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

export function normalizeParticle(p: Partial<Particle>): Particle {
  const now = Date.now();
  const size = p.size ?? p.radius ?? 18;
  return {
    id: p.id || `${now}-${Math.random().toString(36).slice(2, 8)}`,
    text: p.text || p.title || "",
    title: p.title || p.text || "",
    content: p.content || p.description || p.text || "",
    description: p.description || p.content || "",
    visibility: (p.visibility as Particle["visibility"]) || "Private",
    galaxyId: p.galaxyId || "",
    mass: p.mass ?? 1,
    version: p.version ?? 1,
    keywords: p.keywords || [],
    parentIds: p.parentIds || [],
    parentAuthors: p.parentAuthors || [],
    authorId: p.authorId || "anonymous",
    energy: p.energy ?? 100,
    noveltyScore: p.noveltyScore ?? 0.5,
    history: p.history || [p.content || p.text || ""],
    bornAt: typeof p.bornAt === "number" ? p.bornAt : typeof p.createdAt === "number" ? p.createdAt : now,
    createdAt: typeof p.createdAt === "number" ? p.createdAt : typeof p.bornAt === "number" ? p.bornAt : now,
    x: p.x ?? 200,
    y: p.y ?? 200,
    vx: p.vx ?? 0,
    vy: p.vy ?? 0,
    radius: size,
    size,
    color: p.color || "#a78bfa",
  };
}
