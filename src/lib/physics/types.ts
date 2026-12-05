// v1.8 Canonical Types — ONE source of truth
// Particle: content + x/y ONLY. No text/title/position/charge.
// Galaxy: position KEPT for now (canvas computes centre from members, but
// galaxy spawn needs a position). If you want to collapse it too, delete it
// and compute galaxy centre in canvas only.

export interface Vec2 {
  x: number;
  y: number;
}

export interface BorderLink {
  otherGalaxyId: string;
  similarity: number; // 0.0 - 1.0
}

export type ParticleVisibility = "Private" | "Public" | "Hidden";
export type GalaxyStatus = "Private" | "Public" | "Sleeping" | "Hidden";
export type GalaxyLabel = "Stub" | "Proto" | "Active";

export interface Particle {
  id: string;
  content: string; // ONLY text field. DELETE text/title — they no longer exist.
  keywords: string[];
  language: string;
  authorId: string;
  parentIds: string[]; // 0 = root, 1 = IMPROVE/NEXT, 2 = synthesis
  parentAuthors: string[]; // credit only, NOT authors
  galaxyId: string;
  borderLinks: BorderLink[]; // galaxy-to-galaxy, NOT particle-to-particle
  mass: number; // 1-1000, +1 per KEEP
  energy: number; // 1 = active, 0 = sleeping
  x: number; // ONLY position. DELETE position: {x,y}
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAt: number;
  createdAt: number;
  visibility: ParticleVisibility;
  version: number;
  history: string[]; // previous content versions
}

export interface Galaxy {
  id: string;
  name: string;
  topKeywords: string[];
  particleCount: number;
  mass: number; // sum of particle masses
  position: Vec2; // spawn centre. Canvas draws centre from members, not this.
  brightness: number; // 0.0 - 1.0, proportional to mass
  status: GalaxyStatus; // Private | Public | Sleeping | Hidden
  label: GalaxyLabel; // Stub (1) | Proto (<3) | Active (>=3)
  founderId: string;
  isService: boolean; // always false in MVP
}

export interface Mission {
  id: string;
  particleId: string;
  title: string;
  steps: string[];
  checklist: boolean[];
  deadline: number | null;
  createdAt: number;
}

export type UserActionType = "NEXT" | "KEEP" | "DO_IT" | "FORK" | "PUBLISH" | "IMPROVE";

export interface UserAction {
  userId: string;
  particleId: string;
  action: UserActionType;
  timestamp: number;
}

// v1.8 Physics Config — FIX #8: NO charge, NO electrostatic, NO collision restitution.
// Physics is visual only. Force = (mass1 * mass2 * similarity) / max(distance, 10)^2
export interface ForceConfig {
  gravityStrength: number; // multiplier for attraction, default 120
  damping: number; // 0.92 — velocity retained per frame
  minDistance: number; // 10 — prevents divide-by-zero
  maxForce: number; // 100 — cap
  maxVelocity: number; // 120 — clamp
  maxActiveParticles: number; // 80 — O(n^2) cap
}

export const DEFAULT_FORCE_CONFIG: ForceConfig = {
  gravityStrength: 120,
  damping: 0.92,
  minDistance: 10,
  maxForce: 100,
  maxVelocity: 120,
  maxActiveParticles: 80,
};
