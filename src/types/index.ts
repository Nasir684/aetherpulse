// v1.8 — Private-First MVP Types
// CANONICAL: Particle = content + x/y ONLY. No title/text/position.
// This file REPLACES both previous types.ts versions.

export type Visibility = "Private" | "Public" | "Hidden";
export type GalaxyStatus = "Private" | "Public" | "Sleeping" | "Hidden";
export type GalaxyLabel = "Stub" | "Proto" | "Active";

export interface BorderLink {
  otherGalaxyId: string;
  similarity: number; // 0.0 - 1.0
}

export interface Particle {
  id: string;
  // DELETED: title, text — content is the ONLY text field.
  // Any file doing p.title / p.text will now fail tsc — that's intentional.
  content: string;
  keywords: string[]; // from extractKeywords()
  language: string; // e.g. "en" / "ur" / "ps"
  authorId: string;
  parentIds: string[]; // empty = original idea. 1 = IMPROVE/NEXT, 2 = synthesis
  parentAuthors: string[]; // credit only, NOT authors
  galaxyId: string;
  borderLinks: BorderLink[]; // galaxy-to-galaxy, replaces dual-galaxy ownership
  mass: number; // starts at 1, +1 per KEEP
  energy: number; // high if interacted last 30 days
  // DELETED: position: {x,y} — x/y below are the ONLY position.
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAt: number;
  createdAt: number; // same as bornAt, for sorting
  visibility: Visibility; // Private by default
  version: number; // starts at 1
  history: string[]; // old content versions
  noveltyScore?: number; // kept for compat, optional
  // REMOVED: charge — charge controls removed, no electrostatic force
}

export interface Galaxy {
  id: string;
  name: string;
  topKeywords: string[];
  particleCount: number;
  mass: number; // sum of particle masses
  position: { x: number; y: number }; // spawn centre only. Canvas draws centre from members.
  brightness: number; // 0.0 - 1.0, proportional to mass
  status: GalaxyStatus; // Private / Public / Sleeping / Hidden — NOT Proto/Stub
  label: GalaxyLabel; // Stub if 1, Proto if <3, Active if >=3
  founderId: string;
  isService: boolean; // boolean, always false in MVP
}

export interface Mission {
  id: string;
  particleId: string;
  title: string;
  steps: string[];
  checklist: boolean[];
  // FIX: Was string | null in old types, but store writes deadline: null (number).
  // Canonical is number | null (epoch ms). Update any UI that formats it.
  deadline: number | null;
  createdAt: number;
}

export interface UserAction {
  userId: string;
  particleId: string;
  action: "NEXT" | "KEEP" | "DO_IT" | "FORK" | "PUBLISH" | "IMPROVE";
  timestamp: number;
}

// Kept for AI child generation
export interface SynthesisResult {
  // FIX: Old type had title + content, but synthesis returns content only.
  // Canonical is content only. title deleted.
  content: string;
  noveltyScore: number;
  source?: string;
  text?: string; // legacy AI field, kept optional for compat — DO NOT write new code using it
  description?: string;
}

// Physics config — v1.8: NO charge, NO electrostatic, NO collision restitution.
// Force = (mass1 * mass2 * similarity) / max(distance, 10)^2, capped at 100.
export interface ForceConfig {
  gravityStrength: number; // 120
  damping: number; // 0.92
  minDistance: number; // 10
  maxForce: number; // 100
  maxVelocity: number; // 120
  maxActiveParticles: number; // 80
}

export const DEFAULT_FORCE_CONFIG: ForceConfig = {
  gravityStrength: 120,
  damping: 0.92,
  minDistance: 10,
  maxForce: 100,
  maxVelocity: 120,
  maxActiveParticles: 80,
};

export interface Vec2 {
  x: number;
  y: number;
}

// SimulationState — mirrors useSimulation store
export interface SimulationState {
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
  lastCollisionAt: number; // kept for compat, not used in MVP — no auto collision
  lastMessage: string | null;
}
